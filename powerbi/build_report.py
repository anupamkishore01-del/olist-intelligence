"""Builds the Olist delivery report (PDF + PNGs) and the CSVs used to build the Power BI file.
Run: python3 build_report.py <folder-with-the-9-olist-csvs>
Uses the SAME view definitions as supabase/migrations/002_views.sql."""
import sys, os, duckdb, matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.backends.backend_pdf import PdfPages
ROOT=os.path.dirname(os.path.abspath(__file__)); D=sys.argv[1].rstrip("/")+"/"
con=duckdb.connect()
for t,f in {"customers":"olist_customers_dataset","orders":"olist_orders_dataset","order_items":"olist_order_items_dataset","order_reviews":"olist_order_reviews_dataset"}.items():
    con.execute(f"create table {t} as select * from read_csv_auto('{D}{f}.csv',header=true,sample_size=-1)")
con.execute(open(os.path.join(ROOT,"..","supabase","migrations","002_views.sql")).read())
def q(sql): return con.execute(sql).df()
monthly=q("""select strftime(date_trunc('month',d.purchased_at),'%Y-%m') as month, count(*) as orders, round(sum(r.revenue),0) as revenue,
  round(100.0*avg((not d.is_late)::int),1) as on_time_pct from delivered_orders d left join order_revenue r using(order_id)
  where d.purchased_at>='2017-01-01' and d.purchased_at<'2018-09-01' group by 1 order by 1""")
buckets=q("""select d.delay_bucket, count(*) as orders, round(avg(r.review_score),2) as avg_review from delivered_orders d join latest_review r using(order_id)
  group by 1 order by min(case d.delay_bucket when 'on_time' then 0 when '1-3 days late' then 1 when '4-7 days late' then 2 else 3 end)""")
states=q("""select customer_state as state, count(*) as orders, round(100.0*avg(is_late::int),1) as late_pct from delivered_orders group by 1 having count(*)>=100 order by late_pct desc""")
kpi=q("""select count(*) as delivered_orders, round(100.0*avg((not is_late)::int),1) as on_time_pct, round(100.0*avg(is_late::int),2) as late_pct from delivered_orders""").iloc[0]
rev_total=float(q("select sum(r.revenue) s from delivered_orders d join order_revenue r using(order_id)").s[0])
late_rev=q("select round(avg(r.review_score),2) a from delivered_orders d join latest_review r using(order_id) where is_late").a[0]
ot_rev=q("select round(avg(r.review_score),2) a from delivered_orders d join latest_review r using(order_id) where not is_late").a[0]
for n,df in [("monthly_revenue_ontime",monthly),("review_by_delay",buckets),("state_late_rates",states)]: df.to_csv(os.path.join(ROOT,"data",n+".csv"),index=False)
BLUE,RED,INK,MUTE,GRID="#2a6fb0","#c8502d","#1f2933","#6b7785","#e4e8ec"
plt.rcParams.update({"font.family":"DejaVu Sans","axes.edgecolor":GRID,"axes.labelcolor":MUTE,"xtick.color":MUTE,"ytick.color":MUTE,"axes.spines.top":False,"axes.spines.right":False})
def page(title,sub):
    f=plt.figure(figsize=(13.33,7.5)); f.patch.set_facecolor("white")
    f.text(.05,.93,title,fontsize=22,fontweight="bold",color=INK); f.text(.05,.885,sub,fontsize=11,color=MUTE)
    f.text(.05,.03,"Olist Brazilian e-commerce, delivered orders only. Revenue = sum of item price (freight excluded). Shows association, not causation.",fontsize=8.5,color=MUTE); return f
def tile(f,x,label,val,col=INK):
    f.text(x,.76,val,fontsize=26,fontweight="bold",color=col); f.text(x,.72,label,fontsize=10,color=MUTE)
pages=[]
# page 1
f=page("Revenue grew through 2017, then levelled off","Olist overview, delivered orders. Chart shows Jan 2017 to Aug 2018 (other months are too small or incomplete).")
tile(f,.05,"delivered orders",f"{int(kpi.delivered_orders):,}"); tile(f,.28,"total revenue (BRL)",f"{rev_total/1e6:.1f}M"); tile(f,.52,"delivered on time",f"{kpi.on_time_pct:.1f}%",BLUE); tile(f,.75,"delivered late",f"{kpi.late_pct:.2f}%",RED)
ax=f.add_axes([.07,.19,.88,.45]); ax.plot(monthly.month,monthly.revenue/1e3,color=BLUE,lw=2,marker="o",ms=5)
ax.set_ylabel("Revenue per month (BRL thousands)"); ax.grid(axis="y",color=GRID); ax.set_ylim(0); ax.tick_params(axis="x",rotation=45)
ax.set_title("Monthly revenue trend",loc="left",color=INK,fontsize=13,fontweight="bold")
i=monthly.revenue.idxmax(); ax.annotate(f"Peak: {monthly.month[i]}\nBRL {monthly.revenue[i]/1e3:,.0f}k",(i,monthly.revenue[i]/1e3),(i-6,monthly.revenue[i]/1e3*0.92),color=INK,fontsize=10,arrowprops=dict(arrowstyle="-",color=MUTE))
pages.append(f)
# page 2
f=page("Late deliveries go with much lower review scores","On-time rate over time, and average review score by how late the order was")
a=f.add_axes([.07,.14,.40,.62]); a.plot(monthly.month,monthly.on_time_pct,color=BLUE,lw=2,marker="o",ms=5); a.set_ylim(70,100); a.grid(axis="y",color=GRID); a.tick_params(axis="x",rotation=60,labelsize=8)
a.set_ylabel("On-time orders (%)"); a.set_title("On-time rate by month",loc="left",color=INK,fontsize=13,fontweight="bold")
w=monthly.on_time_pct.idxmin(); a.annotate(f"Lowest: {monthly.month[w]}\n{monthly.on_time_pct[w]:.1f}%",(w,monthly.on_time_pct[w]),(w-8,monthly.on_time_pct[w]+3),color=INK,fontsize=10,arrowprops=dict(arrowstyle="-",color=MUTE))
b=f.add_axes([.56,.14,.39,.62]); lab=["On time","1-3 days\nlate","4-7 days\nlate","8+ days\nlate"]; cols=[BLUE,RED,RED,RED]
bars=b.bar(lab,buckets.avg_review,color=cols,width=.6); b.set_ylim(0,5); b.grid(axis="y",color=GRID); b.set_axisbelow(True); b.set_ylabel("Average review score (1-5)")
for r,v,n in zip(bars,buckets.avg_review,buckets.orders): b.text(r.get_x()+r.get_width()/2,v+.08,f"{v:.2f}",ha="center",color=INK,fontsize=11,fontweight="bold"); b.text(r.get_x()+r.get_width()/2,.15,f"{n:,}\norders",ha="center",color="white",fontsize=8.5)
b.set_title("Review score by delivery delay",loc="left",color=INK,fontsize=13,fontweight="bold")
pages.append(f)
# page 3
f=page("Late rates are highest in the north-east states",f"Share of delivered orders that arrived after the estimated date, by customer state ({len(states)} states with 100+ orders)")
ax=f.add_axes([.09,.14,.50,.70]); s=states.iloc[::-1]; c=[RED if v>=states.late_pct.median()*1.5 else BLUE for v in s.late_pct]
ax.barh(s.state,s.late_pct,color=c,height=.65); ax.set_xlabel("Late deliveries (%)"); ax.grid(axis="x",color=GRID); ax.set_axisbelow(True)
for y,v in enumerate(s.late_pct): ax.text(v+.3,y,f"{v:.1f}%",va="center",fontsize=8,color=INK)
ax.tick_params(axis="y",labelsize=9)
top=states.head(3); txt="What to notice\n\n"+"\n".join(f"- {r.state}: {r.late_pct:.1f}% late ({int(r.orders):,} orders)" for r in top.itertuples())
txt+=f"\n\n- Overall, {kpi.late_pct:.2f}% of orders are late.\n- Orders that are late average {late_rev:.2f} stars; on-time\n  orders average {ot_rev:.2f}.\n- Lowest late rate: {states.state.iloc[-1]} ({states.late_pct.iloc[-1]:.1f}%)."
f.text(.64,.78,txt,fontsize=12,color=INK,va="top",linespacing=1.6)
pages.append(f)
with PdfPages(os.path.join(ROOT,"report","Olist_Delivery_Report.pdf")) as pdf:
    for i,f in enumerate(pages,1):
        pdf.savefig(f); f.savefig(os.path.join(ROOT,"screenshots",f"page{i}.png"),dpi=110)
print(kpi.to_dict(),rev_total,late_rev,ot_rev); print(monthly.tail(3)); print(states.head(5))
