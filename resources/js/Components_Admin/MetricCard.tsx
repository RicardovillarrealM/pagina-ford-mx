import React from 'react';
import { LucideIcon, TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface MetricCardProps {
    title: string;
    value: string | number;
    icon: LucideIcon;
    trend?: number; // percentage
    trendLabel?: string;
    alert?: boolean; // specialized style for pending
}

export default function MetricCard({ title, value, icon: Icon, trend, trendLabel, alert }: MetricCardProps) {
    const isPositive = trend && trend > 0;
    const isNegative = trend && trend < 0;

    return (
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-between h-full">
            <div className="flex justify-between items-start mb-4">
                <span className="text-gray-500 font-medium text-sm">{title}</span>
                <div className={`p-2 rounded-lg ${alert ? 'bg-orange-100 text-orange-600' : 'bg-gray-50 text-gray-600'}`}>
                    <Icon className="w-5 h-5" />
                </div>
            </div>
            
            <div className="space-y-1">
                <h3 className="text-2xl font-bold text-gray-900">{value}</h3>
                
                {alert ? (
                    <p className="text-sm font-medium text-orange-600 flex items-center gap-1">
                        Requiere Atención
                    </p>
                ) : (
                    <div className="flex items-center gap-2 text-sm">
                        {trend !== undefined && (
                            <span className={`flex items-center font-semibold ${
                                isPositive ? 'text-green-600' : isNegative ? 'text-red-600' : 'text-gray-500'
                            }`}>
                                {isPositive && <TrendingUp className="w-4 h-4 mr-1" />}
                                {isNegative && <TrendingDown className="w-4 h-4 mr-1" />}
                                {Math.abs(trend)}%
                            </span>
                        )}
                        {trendLabel && <span className="text-gray-400 text-xs">{trendLabel}</span>}
                    </div>
                )}
            </div>
        </div>
    );
}
