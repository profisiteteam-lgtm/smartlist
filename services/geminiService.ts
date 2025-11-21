export const breakDownTaskWithGemini = async (taskTitle: string): Promise<string[]> => {
  try {
    const response = await fetch("/api/breakdown", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ taskTitle })
    });

    const data = await response.json();

    if (!response.ok) {
      console.error("Erro na API:", data.error);
      return [];
    }

    return data.steps || [];

  } catch (error) {
    console.error("Erro ao conectar com Gemini:", error);
    return [];
  }
};
