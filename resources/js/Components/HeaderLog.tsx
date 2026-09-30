import { Link } from "@inertiajs/react";
import React from "react";
import logoFord from "../../assets/images/logoFord.jpg";

export default function HeaderLog() {
    return (
        <header className="w-full overflow-x-hidden bg-white shadow-md">
            <div className="w-full px-3 py-2">
                <div className="flex items-center justify-between w-full gap-2">
                    <div className="flex items-center gap-2 overflow-hidden">
                        <Link href="/" className="flex-shrink-0">
                            <img
                                src={logoFord}
                                alt="Ford logo"
                                className="h-7 md:h-9 w-auto object-contain bg-white rounded p-1"
                            />
                        </Link>
                    </div>

                    <span className="text-[10px] sm:text-xs font-bold text-[#DF0A22] flex-shrink-0">
                        ZAPATA III
                    </span>
                </div>
            </div>
        </header>
    );
}