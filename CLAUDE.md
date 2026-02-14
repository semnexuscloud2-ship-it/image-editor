# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Comandos de Desenvolvimento

```bash
npm run dev      # Inicia servidor de desenvolvimento Vite
npm run build    # Compila TypeScript e gera build de produção
npm run lint     # Executa ESLint
npm run preview  # Visualiza build de produção
```

## Arquitetura

Editor de imagens baseado no navegador com três ferramentas principais:

### Rotas (React Router)
- `/converter` - Conversão em lote de imagens (WebP, PNG, JPEG)
- `/svg-editor` - Editor de ícones vetoriais com Fabric.js
- `/background-remover` - Remoção de fundo com IA local (@imgly/background-removal)

### Estrutura de Estado (Zustand)
Cada funcionalidade tem seu próprio store em `src/stores/`:
- `converterStore.ts` - Lista de arquivos, formato de saída, qualidade, status de processamento
- `svgEditorStore.ts` - Ferramenta ativa, cores, configurações do canvas
- `backgroundRemoverStore.ts` - Imagens, status do modelo, progresso
- `themeStore.ts` - Tema claro/escuro com persistência em localStorage

### Padrão de Features
Lógica de negócio separada dos componentes em `src/features/`:
- `useImageConverter.ts` - Processamento via Web Worker, download individual e em ZIP
- `useBackgroundRemover.ts` - Carregamento lazy do modelo, processamento com progresso

### Processamento de Imagens
- **Converter**: Usa Web Worker (`src/workers/imageProcessor.worker.ts`) com OffscreenCanvas para conversão sem bloquear a UI
- **Background Remover**: Usa WebGPU quando disponível, fallback para WASM

### Componentes UI
- Baseados em Radix UI primitives (`src/components/ui/`)
- Utilidade `cn()` para merge de classes Tailwind (`src/lib/utils.ts`)
- Ícones via Lucide React

### Path Alias
`@/*` mapeia para `./src/*` (configurado em tsconfig.json e vite.config.ts)

### Build Optimization
Vite configurado com manual chunks para separar:
- `fabric` - Biblioteca de canvas pesada
- `vendor` - React, React Router, Zustand
- `ui` - Componentes Radix UI
