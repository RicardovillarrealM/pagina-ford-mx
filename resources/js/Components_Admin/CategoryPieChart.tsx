import React from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';

interface CategoryChartProps {
    data: { name: string; value: number }[];
}

const COLORS = ['#1e1b4b', '#3b82f6', '#e5e7eb', '#F59E0B'];

export default function CategoryPieChart({ data }: CategoryChartProps) {
    const total = data.reduce((acc, curr) => acc + curr.value, 0);

    const dataWithPercentage = data.map(item => ({
        ...item,
        percentage: total > 0 ? Math.round((item.value / total) * 100) : 0
    }));

    if (!data || data.length === 0) {
        return (
            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm h-full flex flex-col items-center justify-center text-center">
                <h3 className="font-bold text-gray-900 text-lg mb-2">Ventas por Categoría</h3>
                <div className="p-4 bg-gray-50 rounded-full mb-3">
                    <svg className="w-6 h-6 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                </div>
                <p className="text-sm text-gray-500">No hay datos suficientes para mostrar estadísticas.</p>
            </div>
        );
    }

    return (
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm h-full">
            <h3 className="font-bold text-gray-900 text-lg mb-6">Ventas por Categoría</h3>

            <div className="h-[200px] w-full relative">
                {/* Center Label Overlay */}
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                    <span className="text-gray-400 text-xs font-medium uppercase tracking-wider">Top</span>
                    {data.length > 0 && (
                        <span className="text-gray-900 font-bold text-sm text-center px-8 truncate max-w-full">
                            {data[0].name.split(' ')[0]}
                        </span>
                    )}
                </div>

                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie
                            data={dataWithPercentage}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={80}
                            paddingAngle={5}
                            dataKey="value"
                            stroke="none"
                        >
                            {data.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                        </Pie>
                        <Tooltip
                            formatter={(value: number | undefined) => `$${(value || 0).toLocaleString()}`}
                        />
                    </PieChart>
                </ResponsiveContainer>
            </div>

            <div className="mt-6 space-y-3">
                {dataWithPercentage.map((item, index) => (
                    <div key={index} className="flex justify-between items-center text-sm">
                        <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }}></div>
                            <span className="font-medium text-gray-700 truncate max-w-[120px]" title={item.name}>{item.name}</span>
                        </div>
                        <span className="font-bold text-gray-900">{item.percentage}%</span>
                    </div>
                ))}
            </div>
        </div>
    );
}
