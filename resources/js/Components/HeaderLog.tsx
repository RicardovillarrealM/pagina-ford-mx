import { Link } from "@inertiajs/react";
import React from "react";
import logoMotorcraft from "../../assets/images/motorcraft-vector-logo.png";

export default function HeaderLog() {
    return (
        <header className="w-full overflow-x-hidden bg-white shadow-sm border-b border-gray-100">
            <div className="w-full px-4 sm:px-8 py-3">
                <div className="flex items-center justify-between w-full gap-2">
                    <Link href="/" className="inline-block hover:opacity-95 transition-opacity">
                        <img
                            src={logoMotorcraft}
                            alt="Motorcraft"
                            className="h-10 sm:h-12 md:h-14 w-auto object-contain"
                        />
                    </Link>
                </div>
            </div>
        </header>
    );
}