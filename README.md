# Sis Clínica Demo

![Sis Clínica Banner](./sis-banner.png)

> Sistema de gestão clínica interativo - Versão estática e responsiva

<div align="center">

![Status](https://img.shields.io/badge/Status-Desenvolvimento-yellow?style=flat-square)
![Licença](https://img.shields.io/badge/Licença-MIT-blue?style=flat-square)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-F7DF1E?style=flat-square&logo=javascript)
![HTML5](https://img.shields.io/badge/HTML5-E34C26?style=flat-square&logo=html5)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3)

</div>

---

## Sumário

- [Sis Clínica Demo](#sis-clínica-demo)
  - [Sumário](#sumário)
  - [Sobre o Projeto](#sobre-o-projeto)
    - [Características](#características)
  - [Tecnologias Utilizadas](#tecnologias-utilizadas)
  - [Credenciais de Acesso](#credenciais-de-acesso)
  - [Como Executar](#como-executar)
    - [Pré-requisitos](#pré-requisitos)
    - [Instalação](#instalação)
    - [Execução Alternativa](#execução-alternativa)
  - [Estrutura do Projeto](#estrutura-do-projeto)
  - [Funcionalidades em Detalhe](#funcionalidades-em-detalhe)
    - [Dashboard](#dashboard)
    - [Gestão de Pacientes](#gestão-de-pacientes)
    - [Agendamento](#agendamento)
    - [Sistema de Autenticação](#sistema-de-autenticação)
  - [Persistência de Dados](#persistência-de-dados)
  - [Fluxo de Uso Típico](#fluxo-de-uso-típico)
  - [Notas Importantes](#notas-importantes)
  - [Contribuições](#contribuições)
  - [📄 Licença](#-licença)

---

## Sobre o Projeto

**Sis Clínica Demo** é uma aplicação web moderna e responsiva que demonstra um sistema completo de gestão para clínicas de saúde. Desenvolvida com `localStorage` do navegador para persistência de dados, sendo ideal para prototipagem e demonstrações.

### Características

- ✅ **Dashboard Intuitivo** - Indicadores de fila, agenda, faltas e arquivos em tempo real
- ✅ **Gestão de Fila** - Busca avançada, filtros por urgência e origem
- ✅ **Cadastro de Pacientes** - Criar e editar dados fictícios com validação
- ✅ **Agendamento Inteligente** - Grade semanal interativa com múltiplas salas
- ✅ **Visualização Pública** - Horários acessíveis sem autenticação
- ✅ **Gerenciamento de Ausências** - Registro de faltas e arquivamento
- ✅ **Relatórios por Profissional** - Lista de psicoterapeutas e seus pacientes
- ✅ **Backup Local** - Exportação e importação de dados em JSON
- ✅ **Restauração Rápida** - Botão para resetar dados fictícios originais
- ✅ **Design Responsivo** - Funcional em desktop, tablet e mobile

---

## Tecnologias Utilizadas

| Camada              | Tecnologia                     |
| ------------------- | ------------------------------ |
| **Frontend**        | HTML5, CSS3, JavaScript (ES6+) |
| **Armazenamento**   | LocalStorage Browser API       |
| **Desenvolvimento** | NPM, Vite                      |
| **Responsividade**  | Mobile-First CSS               |

---

## Credenciais de Acesso

| Perfil                | Usuário      | Senha                |
| --------------------- | ------------ | -------------------- |
| **Administrador**     | `admin`      | `admin123`           |
| **Estagiário**        | `estagiario` | `demo123`            |
| **Horários Públicos** | —            | Botão "Ver horários" |

> [!NOTE] Todas as informações são fictícias e destinadas apenas para demonstração.

---

## Como Executar

### Pré-requisitos

- Node.js 14+
- npm ou yarn

### Instalação

```bash
# Clonar repositório
git clone https://github.com/seu-usuario/sis-clinica-demo.git
cd sis-clinica-demo

# Instalar dependências
npm install

# Iniciar servidor de desenvolvimento
npm run dev
```

Após executar `npm run dev`, acesse o URL exibido no terminal (geralmente `http://localhost:5173`)

### Execução Alternativa

Você também pode abrir `index.html` diretamente no navegador, mas usar o servidor local é recomendado para evitar restrições de módulos ES6 em alguns navegadores.

```bash
# Alternativa: abrir diretamente (não recomendado)
open index.html
```

---

## Estrutura do Projeto

```
sis-clinica-demo/
├── index.html              # Página principal
├── package.json            # Dependências e scripts
├── css/
│   ├── base.css           # Estilos base e variáveis
│   ├── components.css     # Componentes reutilizáveis
│   ├── layout.css         # Layout principal
│   ├── main.css           # Estilos globais
│   ├── responsive.css     # Media queries
│   └── screens.css        # Estilos de telas/páginas
└── js/
    ├── main.js            # Entrada principal
    ├── api.js             # Simulação de requisições
    ├── config.js          # Configurações globais
    ├── storage.js         # Gerenciamento de localStorage
    ├── appointments.js    # Lógica de agendamentos
    ├── patients.js        # Gerenciamento de pacientes
    ├── doctors.js         # Dados de profissionais
    ├── navigation.js      # Controle de navegação
    ├── dom.js             # Manipulação do DOM
    ├── utils.js           # Funções utilitárias
    └── exports.js         # Exportação de dados
```

---

## Funcionalidades em Detalhe

### Dashboard

- Visualização de métricas em tempo real
- Cards informativos com contador de pacientes, agendamentos, faltas
- Acesso rápido às principais funcionalidades

### Gestão de Pacientes

- Criar novo paciente com validação de dados
- Editar informações existentes
- Visualizar histórico de atendimentos
- Arquivar pacientes inativos

### Agendamento

- Grade visual semanal por dia e horário
- Múltiplas salas de atendimento
- Remanejamento de horários
- Fila de remanejamento

### Sistema de Autenticação

- Controle de acesso por perfil (admin/estagiário)
- Sessão persistida no localStorage
- Logout seguro

---

## Persistência de Dados

Os dados são salvos automaticamente no `localStorage` do navegador. Para exportar/importar dados:

1. **Exportar:** Clique em "Exportar Backup" e salve o arquivo JSON
2. **Importar:** Clique em "Importar Backup" e selecione um arquivo JSON
3. **Restaurar:** Clique em "Restaurar Dados Originais" para resetar tudo

---

## Fluxo de Uso Típico

1. Faça login como **admin** ou **estagiário**
2. Explore o **Dashboard** para visualizar informações gerais
3. Acesse **Pacientes** para gerenciar cadastros
4. Vá para **Agendamentos** e preencha a grade semanal
5. Use **Fila de Espera** para controlar atendimentos
6. Registre **Faltas** conforme necessário
7. Exporte dados quando desejar fazer backup

---

## Notas Importantes

- **Dados Fictícios:** Todas as informações são simuladas e seguras
- **LocalStorage:** Dados persistem apenas no navegador/dispositivo atual
- **Responsivo:** Funciona perfeitamente em qualquer tamanho de tela
- **Dados Sincronizados:** Mudanças são refletidas instantaneamente

---

## Contribuições

Este é um projeto de portfólio. Sugestões e melhorias são bem-vindas! Abra uma issue ou envie um pull request.

---

## 📄 Licença

Este projeto está sob a licença **MIT**. Veja o arquivo [LICENSE](LICENSE) para mais detalhes.

---

<div align="center">

**Desenvolvido com ❤️ como projeto de portfólio**

[⬆ Voltar ao topo](#-sis-clínica-demo)

</div>
