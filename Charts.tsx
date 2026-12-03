"use client";
import { ResponsiveContainer, LineChart, Line, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
type P = { data: any[]; x: string; y: string; color?: string };
const axis = { stroke: "#64748b", fontSize: 11 };
const tip = { contentStyle: { background: "#111a2e", border: "1px solid #1f2b45", color: "#e2e8f0" } };
export function LineC({ data, x, y, color = "#2dd4bf" }: P) {
  return (<ResponsiveContainer width="100%" height={240}><LineChart data={data}><CartesianGrid stroke="#1f2b45" /><XAxis dataKey={x} {...axis} minTickGap={24} /><YAxis {...axis} /><Tooltip {...tip} /><Line dataKey={y} stroke={color} dot={false} strokeWidth={2} /></LineChart></ResponsiveContainer>);
}
export function BarC({ data, x, y, color = "#3b82f6" }: P) {
  return (<ResponsiveContainer width="100%" height={240}><BarChart data={data}><CartesianGrid stroke="#1f2b45" /><XAxis dataKey={x} {...axis} minTickGap={12} /><YAxis {...axis} /><Tooltip {...tip} /><Bar dataKey={y} fill={color} radius={[4, 4, 0, 0]} /></BarChart></ResponsiveContainer>);
}
