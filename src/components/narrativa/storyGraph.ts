import { getNarrativa } from '@/content/narrativa';
import { PRODUCTS, type ProductKey } from '@/content/products';
import { getProductContent } from '@/lib/getProduct';
import type { ZoomArea } from '@/components/narrativa/ZoomOverlay';
import type { Locale } from '@/i18n/config';

/**
 * Lo que necesita el relato sobre el grafo (`FlowStory`), resuelto en servidor.
 * Lo usan el tour de `/narrativa` y la home, para que los dos pinten el mismo
 * grafo y las mismas fichas.
 */
export async function getStoryGraph(locale: Locale) {
  const { storyLoop, ui } = await getNarrativa(locale);
  const { graph: hubGraph, areas: hubAreas } = await getProductContent(locale);

  // Ficha de cada área para el zoom sobre los nodos: titular, entradilla y
  // viñetas de su página de producto. Nada que redactar aparte.
  // Las dos áreas con foto real del sistema en uso la enseñan antes que el mock.
  const photos: Partial<Record<ProductKey, ZoomArea['photo']>> = {
    tpv: { src: '/assets/tpv-mostrador.jpg', alt: 'El TPV de Solnow en un mostrador, cobrando una reserva', w: 1680, h: 916 },
    operacion: {
      src: '/assets/operacion-tiempo-real.jpg',
      alt: 'La pizarra de operación en tiempo real en la pantalla de una base',
      w: 1680,
      h: 916,
    },
  };
  // Sin el kiosko: su landing es posterior al grafo y ningún nodo la abre (el
  // nodo «Kiosko» de `storyLoop` sigue apuntando al TPV y tiene ficha propia en
  // `nodeCards`). Su ficha solo engordaría la carga de la home y de /narrativa.
  const areas = Object.fromEntries(
    PRODUCTS.filter((a) => a.key !== 'kiosko').map((a) => {
      const c = hubAreas[a.key];
      return [
        a.key,
        { eyebrow: c.hero.eyebrow, title: c.hero.h1, lede: c.hero.lede, bullets: c.bullets, photo: photos[a.key] },
      ];
    }),
  ) as Partial<Record<ProductKey, ZoomArea>>;

  // El mismo grafo del hub, con el bucle del persigue y los canales que el hub
  // aún no pinta: kiosko, OTAs y asistentes de IA.
  // Además, la monitorización pasa a la cadena y el reporting es el dato.
  const { extraChannels, channelOrder, nodeCards, toChain, asData, ...loop } = storyLoop;
  const at = (id: string) => channelOrder.indexOf(id) + 1 || channelOrder.length + 1;
  const out = (id: string) => hubGraph.outputs.find((o) => o.id === id);
  const dataNode = out(asData.id);
  const graph = {
    ...hubGraph,
    ...loop,
    channels: [...hubGraph.channels, ...extraChannels].sort((a, b) => at(a.id) - at(b.id)),
    chain: [...hubGraph.chain, ...toChain.map(out).filter((o) => o !== undefined)],
    outputs: hubGraph.outputs.filter((o) => !toChain.includes(o.id) && o.id !== asData.id),
    data: dataNode && { ...dataNode, sub: asData.sub },
  };

  return { graph, areas, nodeCards, zoom: ui.zoom };
}
