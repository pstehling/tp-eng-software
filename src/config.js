// Configuração da aplicação, lida das variáveis de ambiente (arquivo src/.env).
// Decisão arquitetural DA-04 (docs/arquitetura/arquitetura.md): nenhum endereço ou
// chave fica no código; o mesmo código roda localmente, nos testes e quando publicado.
const path = require('path');

// Caminho explícito: o .env é encontrado mesmo quando o servidor é iniciado fora de src/.
require('dotenv').config({ path: path.join(__dirname, '.env') });

const porta = Number(process.env.PORT) || 3000;

module.exports = {
  porta,
  // Endereço público da aplicação, usado nos links enviados por e-mail (RF-03)
  urlAplicacao: process.env.APP_URL || `http://localhost:${porta}`,
  supabase: {
    url: process.env.SUPABASE_URL,
    chaveAnonima: process.env.SUPABASE_ANON_KEY,
  },
  // Chat com IA (RF-10, RN-05): a chave só existe no servidor. Os modelos são tentados em
  // ordem; o segundo é usado quando o primeiro está sobrecarregado (DA-10).
  ia: {
    chaveApi: process.env.GEMINI_API_KEY,
    modelos: (process.env.GEMINI_MODELOS || 'gemini-3.5-flash-lite,gemini-3.1-flash-lite')
      .split(',').map((modelo) => modelo.trim()).filter(Boolean),
  },
};
