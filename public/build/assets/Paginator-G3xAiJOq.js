import{j as t,L as o}from"./app-D8dTBBym.js";function i({links:a}){return a.length<=3?null:t.jsx("nav",{className:"flex justify-end mt-6 border-t pt-4",children:t.jsx("div",{className:"flex flex-wrap -mb-1",children:a.map((e,l)=>{e.label.includes("Previous")||e.label.includes("Next");let r=e.label;return e.label==="&laquo; Previous"?r="« Anterior":e.label==="Next &raquo;"&&(r="Siguiente »"),t.jsx(o,{className:`
                                mr-1 mb-1 px-4 py-2 text-sm leading-4 border rounded-lg 
                                ${e.active?"bg-indigo-600 text-white border-indigo-600 font-semibold shadow-md":"bg-white text-gray-700 hover:bg-gray-100"}
                                ${!e.url&&"text-gray-400 cursor-default pointer-events-none bg-gray-50"} // Estilo Deshabilitado
                            `,href:e.url||"#",dangerouslySetInnerHTML:{__html:r},preserveScroll:!0},l)})})})}export{i as P};
