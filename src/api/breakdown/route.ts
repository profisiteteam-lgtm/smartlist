import { GoogleGenAI, Type } from "@google/genai";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { taskTitle } = await req.json();

    if (!taskTitle) {
      return NextResponse.json({ error: "Título da tarefa é obrigatório." }, { status: 400 });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: "GEMINI_API_KEY não encontrada." }, { status: 500 });
    }

    const client = new GoogleGenAI({ apiKey });

    const response = await client.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Quebre a seguinte tarefa em 3 a 5 etapas menores e acionáveis: "${taskTitle}"`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            steps: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Lista de subtarefas sugeridas"
            }
          },
          required: ["steps"]
        }
      }
    });

    const json = response.text ? JSON.parse(response.text) : { steps: [] };

    return NextResponse.json({ steps: json.steps });

  } catch (error: any) {
    console.error("Erro na rota API:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
