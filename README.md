# Landing Page (Fictícia) para Ebook + Hotmart + Tracking

Projeto de portfólio baseado em um pedido real de mercado (99freelas): landing page curta, emocional e otimizada para vender um ebook, com estrutura pronta para integração com Hotmart e tracking (GTM/GA4/Meta/Google Ads).

Este repositório é intencionalmente simples: HTML + CSS + JS, sem build, sem dependências.

## O que este projeto demonstra

- Estrutura de landing page de alta conversão (Hero → Benefícios → Conteúdo → Oferta → FAQ → CTA final)
- CTA de checkout “Hotmart-ready” (link configurável em um único lugar)
- Preservação de UTMs para atribuição (utm_source, utm_medium, utm_campaign etc.)
- Eventos de tracking prontos para plugar no GTM/GA4/Meta/Ads
- Layout responsivo e foco em performance (sem bibliotecas)

## Como rodar localmente

Opção 1: abrir direto

- Abra o arquivo `index.html` no navegador

Opção 2: servir via HTTP (recomendado)

```bash
python3 -m http.server 4177
```

Depois acesse:

- http://localhost:4177/

## Como “ativar” a Hotmart

Por padrão, este projeto é uma demo de portfólio: os botões de compra não redirecionam para um checkout real até você configurar o link.

No `index.html`, edite o bloco `LP_CONFIG`:

```js
window.LP_CONFIG = {
  checkoutUrl: "https://pay.hotmart.com/SEU_CODIGO_REAL",
  gtmId: "",
  metaPixelId: "",
  googleAdsId: "",
};
```

Depois disso, todos os botões com classe `.js-checkout` passam a apontar para o `checkoutUrl`.

## UTMs (atribuição de tráfego)

Se você acessar a landing com parâmetros na URL, por exemplo:

```
/?utm_source=meta&utm_medium=cpc&utm_campaign=teste&utm_content=criativoA
```

O script:

- Lê esses parâmetros
- Salva em `sessionStorage` (para persistir durante a sessão)
- Anexa automaticamente as UTMs no link de checkout Hotmart

Parâmetros suportados:

- utm_source, utm_medium, utm_campaign, utm_content, utm_term
- fbclid, gclid

## Tracking (eventos)

Os eventos são enviados para:

- `dataLayer` (quando GTM estiver instalado)
- `fbq` (se o Meta Pixel estiver carregado)
- `gtag` (se o Google Ads/gtag estiver carregado)

Eventos importantes:

- `lp_page_view`: page view lógico do template
- `lp_click`: clique em qualquer elemento com `data-track="..."`
- `lp_checkout_click`: clique em um botão de checkout
- `lp_scroll_depth`: 25%, 50%, 75% e 90% de scroll
- `lp_faq_open`: quando um item do FAQ é aberto

## Como plugar GTM / Pixel / Ads

No `LP_CONFIG`:

- `gtmId`: ex. `"GTM-XXXXXXX"`
- `metaPixelId`: ex. `"1234567890"`
- `googleAdsId`: ex. `"AW-123456789"`

Observação: em projetos reais, o evento de compra (“Purchase”) costuma ser mais confiável configurado no checkout/plataforma (Hotmart), enquanto a landing mede intenção (cliques no CTA) e comportamento (scroll/FAQ).

## Estrutura do projeto

- `index.html`: conteúdo da landing e configuração (`LP_CONFIG`)
- `css/styles.css`: estilos e responsividade
- `js/main.js`: UTMs, tracking e lógica de checkout

## Como reutilizar este template em novos clientes

Checklist rápido:

- Trocar textos (copy), título e oferta
- Trocar paleta de cores (`:root` no CSS)
- Trocar elementos visuais (mockup, ícones, provas)
- Configurar `checkoutUrl` com o link Hotmart do cliente
- Inserir `gtmId`/`metaPixelId`/`googleAdsId` conforme o setup do cliente

## Aviso

Este projeto é fictício e serve para demonstração técnica/portfólio. Não há venda real vinculada por padrão.

