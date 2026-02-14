# Image Editor

Conjunto de ferramentas gratuitas para edição de imagens que roda diretamente no navegador. Nenhum dado é enviado para servidores - todo o processamento acontece localmente.

## Funcionalidades

### 🔄 Conversor de Imagens
Converta múltiplas imagens em lote para WebP, PNG ou JPEG com controle de qualidade.

### 🎨 Editor SVG
Crie e edite ícones vetoriais com formas básicas, cores personalizadas e exporte para SVG ou PNG.

### ✂️ Removedor de Fundo
Remova fundos de imagens usando IA que roda localmente no navegador (WebGPU/WASM).

## Tecnologias

- **React 18** + **TypeScript**
- **Vite** para build e dev server
- **Tailwind CSS** + **Radix UI** para componentes
- **Zustand** para gerenciamento de estado
- **Fabric.js** para canvas do editor SVG
- **@imgly/background-removal** para remoção de fundo com IA

## Instalação

```bash
# Clone o repositório
git clone https://github.com/artursousa/image_editor.git
cd image_editor

# Instale as dependências
npm install

# Inicie o servidor de desenvolvimento
npm run dev
```

## Scripts

| Comando | Descrição |
|---------|-----------|
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Build de produção |
| `npm run preview` | Preview do build |
| `npm run lint` | Verificação de código |

## Licença

MIT
