# MindU-PI

Uma solução robusta e segura que conecta empresas e seus colaboradores a profissionais qualificados da área de saúde mental. Através desta plataforma, empresas parceiras oferecem suporte psicológico e terapêutico como benefício, enquanto os funcionários ganham um canal seguro e personalizado para cuidar do seu bem-estar.

---

## Segurança e Privacidade

A privacidade é o pilar central deste projeto. O sistema foi desenhado para separar estritamente os dados corporativos dos dados de saúde:
A empresa contratante **não tem acesso** a nenhuma informação pessoal, histórico de consultas ou dados clínicos dos funcionários. O anonimato do colaborador é garantido por padrão.
> **Nota:** As empresas parceiras recebem apenas relatórios de engajamento macro, garantindo o sigilo médico/terapêutico de cada indivíduo em total conformidade com as diretrizes de saúde e proteção de dados.

---

## Como Executar o Projeto

### Pré-requisitos
- Git
- Node.js (a versão 24 instalada foi usada nesta auditoria; o projeto não fixa uma versão em `engines` ou `.nvmrc`)
- npm

### Clonando e Rodando

```powershell
# Acesse a pasta mindU deste repositório
Set-Location FrondEnd/mindU

# Instale exatamente as versões do lockfile
npm ci

# Opcional: copie .env.example para .env.local e ajuste a URL da API
Copy-Item .env.example .env.local

# Inicie o Vite
npm run dev

# Abra http://localhost:5173/
```

`VITE_API_BASE_URL` escolhe a URL base da API Java. Em desenvolvimento, o padrão é `http://localhost:8080`; o site conversa com a API por HTTP/JSON, JWT Bearer e multipart nos formulários de profissional e no envio de áudio à Mila. No chat, use o botão de microfone para gravar e toque novamente para transcrever. O navegador pedirá acesso ao microfone; em hosts fora de `localhost`, use HTTPS. Ao parar a gravação, o áudio segue para POST /v1/chat/transcricao; a transcrição entra no campo de mensagem para revisão e envio manual. A rota de conversa por áudio permanece disponível para outros clientes. Para outro ambiente, defina `VITE_API_BASE_URL` em `.env.local` (não versionado). O CORS padrão do backend libera `http://localhost:5173`.

O `.gitignore` exclui `node_modules` e `.env.local`. Se o npm não conseguir acessar o registry, `npm ci` não termina e o build não pode ser validado.

---

## Criado e idealizado por:
Sabrina Abreu, Lívia Figueiredo, Manuela Ramalho e Lucas Vinicius Tinin
