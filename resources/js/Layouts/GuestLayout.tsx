import { Link } from '@inertiajs/react';
import { PropsWithChildren } from 'react';
import logoMotorcraft from '../../assets/images/motorcraft-vector-logo.png';

type GuestProps = PropsWithChildren<{ noCard?: boolean }>;

export default function Guest({ children, noCard }: GuestProps) {
    return (
        <div className="flex min-h-screen flex-col items-center bg-white pt-24 sm:pt-28 sm:justify-center transition-colors duration-300">
            <header className="w-full absolute top-0 left-0 z-20">
                <div className="w-full px-4 sm:px-8 lg:px-12">
                    <div className="flex items-center justify-between py-3 sm:py-4">
                        <Link href="/" className="inline-block hover:opacity-95 transition-opacity">
                            <img 
                                src={logoMotorcraft} 
                                alt="Motorcraft" 
                                className="h-12 sm:h-16 md:h-20 w-auto object-contain" 
                            />
                        </Link>
                    </div>
                </div>
            </header>

            {noCard ? (
                <div className="w-full">{children}</div>
            ) : (
                <div className="mt-6 w-full overflow-hidden bg-white px-6 py-4 shadow-md sm:max-w-md sm:rounded-lg">
                    {children}
                </div>
            )}
        </div>
    );
}
