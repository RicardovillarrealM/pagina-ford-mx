import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface RevenueChartProps {
    data: { name: string; value: number; fullDate: string }[];
    period: string;
    onPeriodChange: (val: string) => void;
    customRange: { start: string; end: string };
    onCustomChange: (key: 'start' | 'end', val: string) => void;
}

export default function RevenueChart({ data, period, onPeriodChange, customRange, onCustomChange }: RevenueChartProps) {
    return (
        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm h-full flex flex-col transition-colors">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
                <div>
                    <h3 className="font-bold text-gray-900 dark:text-white text-lg">Rendimiento de Ventas</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Tendencia de ingresos</p>
                </div>

                <div className="flex flex-wrap gap-2 items-center">
                    {period === 'custom' && (
                        <div className="flex gap-2 items-center">
                            <input
                                type="date"
                                value={customRange.start}
                                onChange={(e) => onCustomChange('start', e.target.value)}
                                className="text-xs border-gray-200 dark:border-gray-600 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 py-1.5 px-2 bg-gray-50 dark:bg-gray-700 dark:text-gray-200"
                            />
                            <span className="text-gray-400">-</span>
                            <input
                                type="date"
                                value={customRange.end}
                                onChange={(e) => onCustomChange('end', e.target.value)}
                                className="text-xs border-gray-200 dark:border-gray-600 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 py-1.5 px-2 bg-gray-50 dark:bg-gray-700 dark:text-gray-200"
                            />
                        </div>
                    )}

                    <div className="relative">
                        <select
                            value={period}
                            onChange={(e) => onPeriodChange(e.target.value)}
                            className="appearance-none bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 border border-indigo-100 dark:border-indigo-800 text-sm font-medium rounded-lg px-4 py-2 pr-8 outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 cursor-pointer transition-colors hover:bg-indigo-100 dark:hover:bg-indigo-900/50"
                        >
                            <option value="week">Esta Semana</option>
                            <option value="month">Último Mes</option>
                            <option value="quarter">Último Trimestre</option>
                            <option value="semester">Último Semestre</option>
                            <option value="year">Último Año</option>
                            <option value="custom">Personalizado</option>
                        </select>
                        <div className="absolute inset-y-0 right-0 flex items-center px-2 pointer-events-none">
                            <svg className="w-4 h-4 text-indigo-600 dark:text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                        </div>
                    </div>
                </div>
            </div>

            <div className="flex-1 w-full min-h-[250px]">
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <defs>
                            <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#4F46E5" stopOpacity={0.3} />
                                <stop offset="95%" stopColor="#4F46E5" stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="#f0f0f0" />
                        <XAxis
                            dataKey="name"
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: '#9CA3AF', fontSize: 12 }}
                            dy={10}
                        />
                        <YAxis
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: '#9CA3AF', fontSize: 12 }}
                            tickFormatter={(value) => `$${value}`}
                        />
                        <Tooltip
                            contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                            formatter={(value: number | undefined) => [`$${(value || 0).toLocaleString()}`, 'Ingresos']}
                            labelFormatter={(label, payload) => {
                                if (payload && payload.length > 0) {
                                    return payload[0].payload.fullDate;
                                }
                                return label;
                            }}
                        />
                        <Area
                            type="monotone"
                            dataKey="value"
                            stroke="#4F46E5"
                            strokeWidth={3}
                            fillOpacity={1}
                            fill="url(#colorValue)"
                        />
                    </AreaChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
}
