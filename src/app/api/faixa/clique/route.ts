import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

/**
 * Slug DESTE app. Fica no servidor de proposito: a origem e a unica coisa que
 * o navegador nao precisa dizer, e assim ninguem falsifica atribuicao.
 * Ao copiar esta rota para outro app da casa, e a unica linha que muda.
 */
const ORIGEM = "travelia";

/**
 * POST /api/faixa/clique  { destino: "mochila" }
 *
 * Grava o clique na faixa cruzada. Existe porque as tabelas sairam do Supabase:
 * o navegador chamava o PostgREST de la direto, e o Neon nao tem endereco
 * publico - a connection string nunca pode ir para o cliente.
 *
 * Responde 204 sempre. Medicao nunca pode atrapalhar a navegacao de quem
 * clicou: slug errado, banco fora do ar ou corpo invalido somem em silencio.
 */
export async function POST(req: Request) {
  try {
    const { destino } = (await req.json()) as { destino?: unknown };

    if (typeof destino === "string" && destino && destino !== ORIGEM) {
      // Slug inexistente e recusado pela chave estrangeira, e destino igual a
      // origem pelo check da tabela - nao ha o que validar aqui.
      await db().query(
        `insert into faixa_cliques (origem, destino) values ($1, $2)`,
        [ORIGEM, destino],
      );
    }
  } catch (e) {
    console.error("[faixa] clique nao registrado:", e);
  }

  return new Response(null, { status: 204 });
}
