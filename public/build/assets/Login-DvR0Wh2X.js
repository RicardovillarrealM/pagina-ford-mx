import{k as g,u,j as e,H as f,L as s,z as a}from"./app-CNWrFm-7.js";import{G as b}from"./GuestLayout-DxeWaO_U.js";import"./motorcraft-vector-logo-CdftX4bo.js";function j({status:n,canResetPassword:l}){const{clearCart:c}=g(),{data:r,setData:i,post:d,processing:p,errors:h,reset:m}=u({email:"",password:"",remember:!1}),x=o=>{if(o.preventDefault(),!r.email.trim()){a.error("Completa el correo electrónico");return}if(!r.email.includes("@")){a.error("El correo debe contener @");return}if(!r.password){a.error("Completa la contraseña");return}d(route("login"),{onFinish:()=>m("password"),onError:t=>{t.email&&a.error(t.email),t.password&&a.error(t.password)},onSuccess:()=>{c()}})};return e.jsxs(b,{noCard:!0,children:[e.jsx(f,{title:"Iniciar sesión",children:e.jsx("link",{rel:"stylesheet",href:"https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&display=swap"})}),e.jsxs("div",{className:"crear-cuenta-pagina",children:[e.jsx("style",{children:`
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
      `}),n&&e.jsx("div",{style:{textAlign:"center",marginBottom:12},children:e.jsx("span",{style:{color:"#10B981",fontWeight:600},children:n})}),e.jsx("div",{className:"contenedor-centrado",children:e.jsxs("div",{className:"caja-formulario",children:[e.jsx("h1",{className:"titulo-principal",children:"Iniciar sesión"}),e.jsxs("form",{className:"formulario-registro",onSubmit:x,noValidate:!0,children:[e.jsxs("div",{className:"grupo-campo",children:[e.jsx("label",{htmlFor:"email",className:"etiqueta",children:"Correo electrónico"}),e.jsx("input",{type:"email",id:"email",className:`campo-texto ${r.email?"campo-lleno":""}`,placeholder:"Ingresa tu correo electrónico",value:r.email,autoComplete:"username",onChange:o=>i("email",o.target.value)})]}),e.jsxs("div",{className:"grupo-campo",children:[e.jsx("label",{htmlFor:"password",className:"etiqueta",children:"Contraseña"}),e.jsx("input",{type:"password",id:"password",className:`campo-texto ${r.password?"campo-lleno":""}`,placeholder:"Ingresa tu contraseña",value:r.password,autoComplete:"current-password",onChange:o=>i("password",o.target.value)})]}),e.jsxs("div",{style:{display:"flex",alignItems:"center",justifyContent:"space-between",marginTop:6},children:[e.jsxs("label",{htmlFor:"remember",style:{display:"flex",alignItems:"center",gap:8,cursor:"pointer"},children:[e.jsx("input",{type:"checkbox",id:"remember",className:"checkbox-custom rounded border-gray-300 text-[#DF0A22] focus:ring-[#DF0A22] dark:border-gray-600 dark:bg-gray-700 dark:text-blue-500 w-[18px] h-[18px] cursor-pointer",checked:r.remember,onChange:o=>i("remember",o.target.checked)}),e.jsx("span",{style:{fontSize:13,color:"var(--muted)"},children:"Recordarme"})]}),l&&e.jsx(s,{href:route("password.request"),className:"enlace-login",children:"¿Olvidaste tu contraseña?"})]}),e.jsx("div",{style:{marginTop:12},children:e.jsx("button",{type:"submit",className:"boton-crear-cuenta",disabled:p,children:"Entrar"})}),e.jsx("div",{className:"separador",children:"O"}),e.jsx("div",{style:{marginTop:12},children:e.jsxs("a",{href:route("auth.google"),className:"btn-google","aria-label":"Continuar con Google",children:[e.jsxs("svg",{viewBox:"0 0 46 46",xmlns:"http://www.w3.org/2000/svg","aria-hidden":"true",children:[e.jsx("path",{fill:"#EA4335",d:"M23 9.5c3.54 0 6.72 1.27 9.23 3.36l6.9-6.9C35.1 2.6 29.4 0 23 0 14.7 0 7.36 4.75 3.68 11.6l7.99 6.2C13.9 12.1 17.96 9.5 23 9.5z"}),e.jsx("path",{fill:"#34A853",d:"M45.5 23c0-1.64-.16-3.22-.45-4.73H23v9.02h12.34c-.53 2.88-2.28 5.13-4.86 6.69l7.45 5.78C43.5 35.1 45.5 29.5 45.5 23z"}),e.jsx("path",{fill:"#4A90E2",d:"M11.67 28.8A13.99 13.99 0 0 1 11.67 17.2L3.68 11.6A23 23 0 0 0 0 23c0 3.56.86 6.92 2.39 9.86l9.28-4.06z"}),e.jsx("path",{fill:"#FBBC05",d:"M23 46c6.4 0 12.1-2.1 16.54-5.7l-7.45-5.78C29.98 34.4 26.7 35.5 23 35.5c-5.08 0-9.3-3.01-11-7.2l-9.28 4.06C7.36 41.25 14.7 46 23 46z"})]}),e.jsx("span",{children:"Continuar con Google"})]})})]}),e.jsx("div",{className:"pie-formulario",children:e.jsxs("p",{className:"texto-pie",children:["¿No tienes cuenta?"," ",e.jsx(s,{href:route("register"),className:"enlace-login",children:"Crea una"})]})})]})})]})]})}export{j as default};
