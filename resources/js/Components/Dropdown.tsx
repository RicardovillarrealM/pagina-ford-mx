import { Transition } from '@headlessui/react';
import { InertiaLinkProps, Link } from '@inertiajs/react';
import {
    createContext,
    Dispatch,
    PropsWithChildren,
    SetStateAction,
    useContext,
    useState,
    useRef,
    useEffect,
} from 'react';
import { createPortal } from 'react-dom';

const DropDownContext = createContext<{
    open: boolean;
    setOpen: Dispatch<SetStateAction<boolean>>;
    toggleOpen: () => void;
    anchorEl: HTMLElement | null;
    setAnchorEl: Dispatch<SetStateAction<HTMLElement | null>>;
}>({
    open: false,
    setOpen: () => {},
    toggleOpen: () => {},
    anchorEl: null,
    setAnchorEl: () => {},
});

const Dropdown = ({ children }: PropsWithChildren) => {
    const [open, setOpen] = useState(false);
    const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);

    const toggleOpen = () => {
        setOpen((previousState) => !previousState);
    };

    return (
        <DropDownContext.Provider value={{ open, setOpen, toggleOpen, anchorEl, setAnchorEl }}>
            <div className="relative">{children}</div>
        </DropDownContext.Provider>
    );
};

const Trigger = ({ children }: PropsWithChildren) => {
    const { open, setOpen, toggleOpen, setAnchorEl } = useContext(DropDownContext);
    const ref = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        // Keep anchor reference current
        setAnchorEl(ref.current);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [ref.current]);

    const renderContent = () => {
        if (typeof children === 'string' || typeof children === 'number') {
            const text = String(children).trim();
            const first = text.split(/\s+/)[0] || text;
            return <span className="inline-block">{first}</span>;
        }
        return children;
    };

    return (
        <>
            <div ref={ref} onClick={() => { toggleOpen(); setAnchorEl(ref.current); }} className="cursor-pointer inline-block">{renderContent()}</div>

            {open && (
                <div
                    className="fixed inset-0 z-40"
                    onClick={() => setOpen(false)}
                ></div>
            )}
        </>
    );
};

const Content = ({
    align = 'right',
    width = 'auto',
    contentClasses = 'py-1 bg-white',
    children,
}: PropsWithChildren<{
    align?: 'left' | 'right';
    width?: '48' | '56' | '64' | 'auto';
    contentClasses?: string;
}>) => {
    const { open, setOpen, anchorEl } = useContext(DropDownContext);

    let alignmentClasses = 'origin-top';

    if (align === 'left') {
        alignmentClasses = 'ltr:origin-top-left rtl:origin-top-right start-0';
    } else if (align === 'right') {
        alignmentClasses = 'ltr:origin-top-right rtl:origin-top-left end-0';
    }

    let widthClasses = '';

    if (width === '48') {
        widthClasses = 'w-48';
    } else if (width === '56') {
        widthClasses = 'w-56';
    } else if (width === '64') {
        widthClasses = 'w-64';
    } else if (width === 'auto') {
        // Allow wider dropdowns to accomodate long names
        widthClasses = 'w-auto min-w-[10rem] max-w-[40rem]';
    }

    const [posStyle, setPosStyle] = useState<Record<string, any> | null>(null);

    useEffect(() => {
        if (!anchorEl) return;

        const update = () => {
            const rect = anchorEl.getBoundingClientRect();
            const gap = 8; // space between trigger and menu
            const top = rect.bottom + gap;

            // Prefer positioning by left, and constrain to viewport with small padding
            const left = Math.max(8, rect.left);
            // When width is 'auto' adapt the dropdown min-width to the trigger's width
            if (width === 'auto') {
                setPosStyle({ position: 'fixed', top: `${top}px`, left: `${left}px`, zIndex: 9999, minWidth: `${rect.width}px` });
            } else {
                setPosStyle({ position: 'fixed', top: `${top}px`, left: `${left}px`, zIndex: 9999 });
            }
        };

        update();
        window.addEventListener('resize', update);
        window.addEventListener('scroll', update, true);
        return () => {
            window.removeEventListener('resize', update);
            window.removeEventListener('scroll', update, true);
        };
    }, [anchorEl, align, width]);

    if (!anchorEl) {
        return null;
    }

    return (
        <>
            {createPortal(
                <Transition
                    show={open}
                    enter="transition ease-out duration-200"
                    enterFrom="opacity-0 scale-95"
                    enterTo="opacity-100 scale-100"
                    leave="transition ease-in duration-75"
                    leaveFrom="opacity-100 scale-100"
                    leaveTo="opacity-0 scale-95"
                >
                    <div
                        style={posStyle || {}}
                        onClick={() => setOpen(false)}
                    >
                        <div
                            className={`rounded-md ring-1 ring-black ring-opacity-5 ${contentClasses} ${alignmentClasses} ${widthClasses} max-h-[20rem] overflow-auto`}
                        >
                            {children}
                        </div>
                    </div>
                </Transition>,
                document.body,
            )}
        </>
    );
};

const DropdownLink = ({
    className = '',
    children,
    ...props
}: InertiaLinkProps) => {
    return (
        <Link
            {...props}
            className={
                'block w-full px-4 py-2 text-start text-sm leading-5 text-gray-700 transition duration-150 ease-in-out hover:bg-gray-100 focus:bg-gray-100 focus:outline-none ' +
                className
            }
        >
            {children}
        </Link>
    );
};

Dropdown.Trigger = Trigger;
Dropdown.Content = Content;
Dropdown.Link = DropdownLink;

export default Dropdown;
