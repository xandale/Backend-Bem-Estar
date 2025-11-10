// controllers/formController.js
import PDFDocument from "pdfkit";
import dotenv from "dotenv";
import fs from "fs";
import fetch from "node-fetch";

dotenv.config();

export const handleRelatorio = async (req, res) => {
  try {
    console.log("📩 [1] Requisição recebida em /relatorio");
    const formData = req.body;
    console.log("📦 [2] Dados recebidos do front-end:", formData);

    // 🔹 Gera o prompt para o Gemini
    const prompt = `
      Gere um relatório personalizado e bem estruturado sobre saúde e bem-estar com base nos seguintes dados fornecidos pelo usuário:
    ${JSON.stringify(formData, null, 2)}

    Regras para o texto:
    - Não use *# ou caracteres especiais.
    - Escreva de forma clara, natural e motivadora.
    - Organize o relatório em seções com títulos (como: "Sono", "Alimentação", "Atividade Física", "Saúde Mental" e "Conclusão").
    - Use parágrafos curtos e bem formatados.
    - Adicione recomendações práticas e personalizadas de alimentação, exercícios, sono e hábitos saudáveis com base nas informações.
    - Termine com uma breve conclusão incentivando o autocuidado e o equilíbrio.

    `;
    console.log("🧠 [3] Prompt preparado para Gemini.");

    // 🔹 Chamada à API do Google Gemini (modelo correto)
    console.log("🚀 [4] Enviando requisição para o Gemini...");
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
        }),
      }
    );

    const data = await response.json();

    // 🔹 Verifica a resposta
    const texto = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!texto) {
      console.error("⚠️ [5.1] A resposta do Gemini veio vazia ou com erro!", JSON.stringify(data, null, 2));
      throw new Error("O Gemini não retornou conteúdo.");
    }

    console.log("✅ [5] Resposta recebida do Gemini com sucesso.");

    // 🔹 Cria o PDF
    console.log("📄 [6] Iniciando geração do PDF...");
    const doc = new PDFDocument();
    const filePath = `./relatorios/relatorio-${Date.now()}.pdf`;

    // Garante que a pasta exista
    if (!fs.existsSync("./relatorios")) {
      fs.mkdirSync("./relatorios");
      console.log("📁 [6.1] Pasta 'relatorios' criada.");
    }

    const writeStream = fs.createWriteStream(filePath);
    doc.pipe(writeStream);
    doc.fontSize(16).text("Relatório de Saúde e Bem-Estar", { align: "center" });
    doc.moveDown();
    doc.fontSize(12).text(texto);
    doc.end();

    console.log("🖨️ [7] PDF sendo gerado em:", filePath);

    // Quando terminar de gerar o PDF
    writeStream.on("finish", () => {
      console.log("✅ [8] PDF finalizado. Enviando para o cliente...");
      res.download(filePath, "relatorio.pdf", (err) => {
        if (err) {
          console.error("❌ [9] Erro ao enviar o PDF:", err);
        } else {
          console.log("📤 [9] PDF enviado com sucesso ao cliente.");
        }

        // Apaga o arquivo após o envio
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
          console.log("🧹 [10] PDF temporário apagado.");
        }
      });
    });

    writeStream.on("error", (err) => {
      console.error("❌ [6.2] Erro ao criar o arquivo PDF:", err);
      if (!res.headersSent) {
        res.status(500).json({ erro: "Erro ao criar o arquivo PDF" });
      }
    });

  } catch (erro) {
    console.error("💥 [ERRO GERAL] Falha no handleRelatorio:", erro);
    if (!res.headersSent) {
      res.status(500).json({ erro: "Erro ao gerar o relatório" });
    }
  }
};