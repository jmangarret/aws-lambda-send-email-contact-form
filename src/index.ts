import { SESClient, SendEmailCommand } from "@aws-sdk/client-ses";
import { APIGatewayProxyEvent, APIGatewayProxyResult } from "aws-lambda";

const ses = new SESClient({ region: "us-east-2" }); // Ohio

export const handler = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
    // 1. Hardened CORS: Solo permitimos tu dominio
    const allowedOrigin = "https://jmangarret19.github.io";
    const requestOrigin = event.headers.origin || event.headers.Origin;

    if (requestOrigin !== allowedOrigin) {
        return {
            statusCode: 403,
            body: JSON.stringify({ message: "Acceso no autorizado" })
        };
    }

    try {
        if (!event.body) throw new Error("Cuerpo vacío");

        const { name, email, message } = JSON.parse(event.body);

        const params = {
            Source: "jmangarret@gmail.com",
            Destination: { ToAddresses: ["icompsoluciones@gmail.com"] },
            Message: {
                Subject: { Data: `📩 Contacto Portafolio: ${name}` },
                Body: {
                    Text: { Data: `Nombre: ${name}\nEmail: ${email}\n\nMensaje:\n${message}` }
                }
            }
        };

        await ses.send(new SendEmailCommand(params));

        return {
            statusCode: 200,
            headers: {
                "Access-Control-Allow-Origin": allowedOrigin,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ message: "Enviado con éxito" })
        };
    } catch (error: any) {
        console.error(error);
        return {
            statusCode: 500,
            headers: { "Access-Control-Allow-Origin": allowedOrigin },
            body: JSON.stringify({ error: error.message })
        };
    }
};