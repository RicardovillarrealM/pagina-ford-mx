import React from 'react';
import { Head } from '@inertiajs/react';
import BaseLayout from '@/Layouts/BaseLayout';

const AvisoFacturacion: React.FC = () => {
    return (
        <BaseLayout>
            <Head title="Políticas de Facturación" />

            <div style={styles.body}>
                <div style={styles.container}>
                    <h1 style={styles.h1}>
                        Políticas de Facturación<br /> Ford Zapata Pachuca
                    </h1>

                    <p style={styles.p}>
                        Para garantizar una correcta emisión de sus comprobantes fiscales digitales (CFDI) y dar cumplimiento a las disposiciones vigentes, se establecen los siguientes términos:
                    </p>

                    <div style={styles.section}>
                        <h3 style={styles.h3}>1. Solicitud de Facturación</h3>
                        <p style={styles.p}>
                            Toda factura deberá ser solicitada al momento de la compra o dentro del <strong>mismo mes calendario</strong> en que se realizó el pago. Por disposición fiscal, no se realizarán facturas de meses anteriores.
                        </p>
                    </div>

                    <div style={styles.section}>
                        <h3 style={styles.h3}>2. Información Fiscal</h3>
                        <p style={styles.p}>
                            Es responsabilidad del cliente proporcionar los datos exactos y actualizados conforme a su <strong>Constancia de Situación Fiscal</strong>:
                        </p>
                        <ul style={styles.ul}>
                            <li style={styles.ulLi}>RFC correcto.</li>
                            <li style={styles.ulLi}>Razón Social completa (sin incluir el régimen societario).</li>
                            <li style={styles.ulLi}>Código Postal del domicilio fiscal.</li>
                            <li style={styles.ulLi}>Régimen Fiscal.</li>
                            <li style={styles.ulLi}>Uso de CFDI solicitado.</li>
                        </ul>
                    </div>

                    <div style={styles.section}>
                        <h3 style={styles.h3}>3. Proceso de Envío</h3>
                        <p style={styles.p}>
                            Una vez validada la información, su factura será enviada al correo electrónico proporcionado en un plazo máximo de <strong>24 a 48 horas hábiles</strong>. En caso de no recibirla, favor de revisar su bandeja de correo no deseado (SPAM).
                        </p>
                    </div>

                    <div style={styles.section}>
                        <h3 style={styles.h3}>4. Correcciones y Cancelaciones</h3>
                        <p style={styles.p}>
                            Cualquier error derivado de información incorrecta proporcionada por el cliente podrá ser corregido únicamente si se solicita dentro de las primeras 72 horas posteriores a la emisión, siempre que corresponda al mismo mes fiscal.
                        </p>
                    </div>

                    <div style={styles.section}>
                        <h3 style={styles.h3}>5. Contacto Directo</h3>
                        <p style={styles.p}>
                            Para cualquier duda o seguimiento relacionado con su facturación, puede contactarnos en:
                            <br />
                            <strong>Correo:</strong> ventas_web@zapata.com.mx
                            <br />
                            <strong>Horario:</strong> Lunes a Viernes de 9:00 AM a 6:00 PM.
                        </p>
                    </div>

                    <div style={styles.footer}>
                        <p style={styles.p}>
                            Al realizar su compra y proporcionar sus datos, usted acepta los presentes términos y condiciones de facturación.
                        </p>
                        <p style={styles.atentamente}>
                            Atentamente,<br /><strong>Administración Ford Zapata Pachuca</strong>
                        </p>
                    </div>
                </div>
            </div>
        </BaseLayout>
    );
}

export default AvisoFacturacion;

const styles = {
    body: {
        padding: '20px',
        backgroundColor: '#f4f4f7',
        minHeight: '100vh',
    } as React.CSSProperties,

    container: {
        maxWidth: '850px',
        margin: '40px auto',
        padding: '50px',
        backgroundColor: '#ffffff',
        borderRadius: '4px',
        boxShadow: '0 2px 10px rgba(0, 0, 0, 0.05)',
        borderTop: '6px solid #2a3382', // Color corporativo Ford/Zapata
    } as React.CSSProperties,

    h1: {
        color: '#2a3382',
        fontSize: '1.6em',
        marginBottom: '30px',
        fontWeight: 'bold',
        textAlign: 'center',
        textTransform: 'uppercase' as any,
    } as React.CSSProperties,

    section: {
        marginBottom: '25px',
        borderBottom: '1px solid #f0f0f0',
        paddingBottom: '15px',
    } as React.CSSProperties,

    h3: {
        color: '#333',
        fontSize: '1.1em',
        marginBottom: '10px',
        fontWeight: 'bold',
    } as React.CSSProperties,

    p: {
        color: '#555',
        fontSize: '0.95em',
        lineHeight: 1.6,
        marginBottom: '10px',
    } as React.CSSProperties,

    ul: {
        listStyle: 'square',
        paddingLeft: '20px',
        fontSize: '0.9em',
        color: '#666',
    } as React.CSSProperties,

    ulLi: {
        marginBottom: '5px',
    } as React.CSSProperties,

    footer: {
        marginTop: '40px',
        paddingTop: '20px',
        textAlign: 'center',
    } as React.CSSProperties,

    atentamente: {
        marginTop: '30px',
        fontSize: '0.95em',
        color: '#2a3382',
    } as React.CSSProperties,
};