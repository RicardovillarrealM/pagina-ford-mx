import GuestLayout from "@/Layouts/GuestLayout";
import { Head, Link, useForm } from "@inertiajs/react";
import { FormEventHandler } from "react";
import toast from "react-hot-toast";

import { useCart } from "@/Contexts/CartContext";

export default function Login({
    status,
    canResetPassword,
}: {
    status?: string;
    canResetPassword: boolean;
}) {
    const { clearCart } = useCart(); // Get clearCart
    const { data, setData, post, processing, errors, reset } = useForm({
        email: "",
        password: "",
        remember: false,
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();

        // Validaciones cliente (estilo proporcionado)
        if (!data.email.trim()) {
            toast.error("Completa el correo electrónico");
            return;
        }
        if (!data.email.includes("@")) {
            toast.error("El correo debe contener @");
            return;
        }
        if (!data.password) {
            toast.error("Completa la contraseña");
            return;
        }

        post(route("login"), {
            onFinish: () => reset("password"),
            onError: (err: any) => {
                // Mostrar errores del servidor si vienen
                if (err.email) toast.error(err.email as string);
                if (err.password) toast.error(err.password as string);
            },
            onSuccess: () => {
                clearCart(); // Clear guest cart on successful login
            },
        });
    };

    return (
        <GuestLayout noCard>
            <Head title="Iniciar sesión">
                <link
                    rel="stylesheet"
                    href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&display=swap"
                />
            </Head>

            <div className="crear-cuenta-pagina">
                <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&display=swap');
        :root{ --bg: #ffffff; --card-bg: #ffffff; --muted: #000000; --primary: #DF0A22; --input-bg: #f3f6f9; --border: #e6e9ef; --text-main: #111827; }
        
        /* Dark Mode Variables applied when 'dark' class is present on html/body */
        :root.dark, .dark { --bg: #030712; --card-bg: #1f2937; --muted: #9ca3af; --primary: #ffffff; --input-bg: #374151; --border: #4b5563; --text-main: #f9fafb; --text-inverse: #000000;}

        body{ background:var(--bg); font-family: 'Inter', system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial; color:var(--text-main); transition: background-color 0.3s, color 0.3s; }
        
        /* Ajustes para posicionar el formulario: dejar espacio para header/logo */
        .crear-cuenta-pagina{ display:flex; min-height:calc(100vh - 160px); align-items:flex-start; }
        .contenedor-centrado{ flex:1 1 auto; display:flex; align-items:center; justify-content:center; padding:40px 12px 24px; }
        .caja-formulario{ width:460px; background:var(--card-bg); border-radius:10px; padding:36px 40px; box-shadow:0 12px 40px rgba(0,0,0,0.12); border:1px solid var(--border); transition: background-color 0.3s, border-color 0.3s; }
        .titulo-principal{ margin:0 0 18px 0; font-size:28px; text-align:center; font-weight:600; color: var(--text-main); }
        .formulario-registro{ display:flex; flex-direction:column; gap:12px; margin-top:10px }
        .grupo-campo{ display:flex; flex-direction:column; gap:6px }
        .etiqueta{ font-size:13px; color:var(--muted) }
        .campo-texto{ height:40px; padding:8px 12px; border-radius:6px; border:1px solid var(--border); background:var(--input-bg); color: var(--text-main); outline:none; transition:box-shadow .12s ease, border-color .12s ease, background-color 0.3s, color 0.3s; }
        .campo-texto:focus{ box-shadow:0 0 0 4px rgba(223,10,34,0.06); border-color:#DF0A22 }
        /* Dark mode focus override */
        .dark .campo-texto:focus { border-color: #60a5fa; box-shadow: 0 0 0 4px rgba(96, 165, 250, 0.2); }

        .caja-formulario input:not(:placeholder-shown),
        .caja-formulario .campo-texto:not(:placeholder-shown) {
          background-color: var(--input-bg) !important;
          border-color: var(--border) !important;
          box-shadow: inset 0 1px 0 rgba(0,0,0,0.02);
          color: var(--text-main) !important;
        }
        
        input:-webkit-autofill, textarea:-webkit-autofill, select:-webkit-autofill {
           -webkit-box-shadow: 0 0 0px 1000px var(--input-bg) inset !important;
           -webkit-text-fill-color: var(--text-main) !important;
           transition: background-color 5000s ease-in-out 0s;
        }

        .campo-texto::placeholder { color: #9CA3AF }
        
        .boton-crear-cuenta{ display:inline-block; width:100%; text-align:center; background:#DF0A22; color:#fff; padding:10px 14px; border-radius:8px; border:none; cursor:pointer; font-weight:600; transition: background-color 0.3s; }
        .dark .boton-crear-cuenta { background: #3b82f6; color: #fff; }
        .dark .boton-crear-cuenta:hover { background: #2563eb; }

         .btn-google{ display:flex; align-items:center; gap:10px; justify-content:center; background:var(--card-bg); color:var(--text-main); border-radius:8px; padding:10px 14px; border:1px solid var(--border); cursor:pointer; box-shadow:0 1px 0 rgba(0,0,0,0.02); position:relative; transition:background .12s ease, color 0.3s; width:100%; height:40px; font-weight:600 }
         .btn-google:hover{ background:var(--input-bg) }
         .btn-google svg{ width:20px; height:20px; display:block }
         
         /* Custom styled checked checkbox: white background with black checkmark */
         .checkbox-custom:checked {
           background-image: url("data:image/svg+xml,%3csvg viewBox='0 0 16 16' fill='%23000000' xmlns='http://www.w3.org/2000/svg'%3e%3cpath d='M12.207 4.793a1 1 0 010 1.414l-5 5a1 1 0 01-1.414 0l-2-2a1 1 0 011.414-1.414L6.5 9.086l4.293-4.293a1 1 0 011.414 0z'/%3e%3c/svg%3e") !important;
           background-color: #ffffff !important;
           border-color: #DF0A22 !important;
         }
         .dark .checkbox-custom:checked {
           background-image: url("data:image/svg+xml,%3csvg viewBox='0 0 16 16' fill='%23000000' xmlns='http://www/w3.org/2000/svg'%3e%3cpath d='M12.207 4.793a1 1 0 010 1.414l-5 5a1 1 0 01-1.414 0l-2-2a1 1 0 011.414-1.414L6.5 9.086l4.293-4.293a1 1 0 011.414 0z'/%3e%3c/svg%3e") !important;
           background-color: #ffffff !important;
           border-color: #3b82f6 !important;
         }

         .separador{ text-align:center; margin:14px 0; font-size:14px; color:var(--muted); font-weight:600; display: flex; align-items: center; justify-content: center; gap: 10px; }
        .separador::before, .separador::after { content: ''; flex: 1; height: 1px; background: var(--border); }
        
        .pie-formulario{ text-align:center; margin-top:12px }
        .texto-pie{ margin:0; text-align:center; color:var(--muted); font-size:13px }
        .enlace-login{ color:#DF0A22; text-decoration:none; font-weight:600; transition: color 0.3s; }
        .dark .enlace-login { color: #60a5fa; }
        .enlace-login:hover { text-decoration: underline; }

        @media (max-width:800px){ .caja-formulario{ width:100%; padding:28px; border-radius:8px } }
      `}</style>



                {status && (
                    <div style={{ textAlign: "center", marginBottom: 12 }}>
                        <span style={{ color: "#10B981", fontWeight: 600 }}>
                            {status}
                        </span>
                    </div>
                )}

                <div className="contenedor-centrado">
                    <div className="caja-formulario">
                        <h1 className="titulo-principal">Iniciar sesión</h1>

                        <form
                            className="formulario-registro"
                            onSubmit={submit}
                            noValidate
                        >
                            <div className="grupo-campo">
                                <label htmlFor="email" className="etiqueta">
                                    Correo electrónico
                                </label>
                                <input
                                    type="email"
                                    id="email"
                                    className={`campo-texto ${data.email ? "campo-lleno" : ""
                                        }`}
                                    placeholder="Ingresa tu correo electrónico"
                                    value={data.email}
                                    autoComplete="username"
                                    onChange={(e) =>
                                        setData("email", e.target.value)
                                    }
                                />
                            </div>

                            <div className="grupo-campo">
                                <label htmlFor="password" className="etiqueta">
                                    Contraseña
                                </label>
                                <input
                                    type="password"
                                    id="password"
                                    className={`campo-texto ${data.password ? "campo-lleno" : ""
                                        }`}
                                    placeholder="Ingresa tu contraseña"
                                    value={data.password}
                                    autoComplete="current-password"
                                    onChange={(e) =>
                                        setData("password", e.target.value)
                                    }
                                />
                            </div>

                            <div
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "space-between",
                                    marginTop: 6,
                                }}
                            >
                                <label
                                    htmlFor="remember"
                                    style={{
                                        display: "flex",
                                        alignItems: "center",
                                        gap: 8,
                                        cursor: "pointer",
                                    }}
                                >
                                    <input
                                        type="checkbox"
                                        id="remember"
                                        className="checkbox-custom rounded border-gray-300 text-[#DF0A22] focus:ring-[#DF0A22] dark:border-gray-600 dark:bg-gray-700 dark:text-blue-500 w-[18px] h-[18px] cursor-pointer"
                                        checked={data.remember}
                                        onChange={(e) =>
                                            setData(
                                                "remember",
                                                e.target.checked
                                            )
                                        }
                                    />
                                    <span
                                        style={{
                                            fontSize: 13,
                                            color: "var(--muted)",
                                        }}
                                    >
                                        Recordarme
                                    </span>
                                </label>

                                {canResetPassword && (
                                    <Link
                                        href={route("password.request")}
                                        className="enlace-login"
                                    >
                                        ¿Olvidaste tu contraseña?
                                    </Link>
                                )}
                            </div>

                            <div style={{ marginTop: 12 }}>
                                <button
                                    type="submit"
                                    className="boton-crear-cuenta"
                                    disabled={processing}
                                >
                                    Entrar
                                </button>
                            </div>

                            <div className="separador">O</div>

                            <div style={{ marginTop: 12 }}>
                                <a
                                    href={route("auth.google")} // <--- Aquí está la magia
                                    className="btn-google"      // Mantenemos tu estilo original
                                    aria-label="Continuar con Google"
                                >
                                    <svg
                                        viewBox="0 0 46 46"
                                        xmlns="http://www.w3.org/2000/svg"
                                        aria-hidden="true"
                                    >
                                        <path
                                            fill="#EA4335"
                                            d="M23 9.5c3.54 0 6.72 1.27 9.23 3.36l6.9-6.9C35.1 2.6 29.4 0 23 0 14.7 0 7.36 4.75 3.68 11.6l7.99 6.2C13.9 12.1 17.96 9.5 23 9.5z"
                                        />
                                        <path
                                            fill="#34A853"
                                            d="M45.5 23c0-1.64-.16-3.22-.45-4.73H23v9.02h12.34c-.53 2.88-2.28 5.13-4.86 6.69l7.45 5.78C43.5 35.1 45.5 29.5 45.5 23z"
                                        />
                                        <path
                                            fill="#4A90E2"
                                            d="M11.67 28.8A13.99 13.99 0 0 1 11.67 17.2L3.68 11.6A23 23 0 0 0 0 23c0 3.56.86 6.92 2.39 9.86l9.28-4.06z"
                                        />
                                        <path
                                            fill="#FBBC05"
                                            d="M23 46c6.4 0 12.1-2.1 16.54-5.7l-7.45-5.78C29.98 34.4 26.7 35.5 23 35.5c-5.08 0-9.3-3.01-11-7.2l-9.28 4.06C7.36 41.25 14.7 46 23 46z"
                                        />
                                    </svg>
                                    <span>Continuar con Google</span>
                                </a>
                            </div>
                        </form>

                        <div className="pie-formulario">
                            <p className="texto-pie">
                                ¿No tienes cuenta?{" "}
                                <Link
                                    href={route("register")}
                                    className="enlace-login"
                                >
                                    Crea una
                                </Link>
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </GuestLayout>
    );
}
