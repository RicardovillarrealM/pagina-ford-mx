import React from 'react';

type Props = {
    title: string;
    value: string | number;
    subtitle?: string;
    alignCenter?: boolean; // si true, centra y muestra el valor debajo del título
};

export default function StatsCard({ title, value, subtitle, alignCenter = false }: Props) {
    if (alignCenter) {
        return (
            <div className="bg-white rounded-lg p-5 shadow-sm flex flex-col items-center text-center">
                <div className="font-medium text-gray-600">{title}</div>
                <div className="text-3xl font-bold mt-2">{value}</div>
                {subtitle && <div className="text-sm text-gray-400 mt-2">{subtitle}</div>}
            </div>
        );
    }

    return (
        <div className="bg-white rounded-lg p-5 shadow-sm flex flex-col">
            <div className="flex items-center justify-between text-gray-600">
                <div className="font-medium">{title}</div>
                <div className="text-2xl font-bold">{value}</div>
            </div>
            {subtitle && <div className="text-sm text-gray-400 mt-2">{subtitle}</div>}
        </div>
    );
}
