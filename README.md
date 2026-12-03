# Le Cabinet Français · Landing page e teste de nível

Página estática (HTML + CSS + JS, sem build) do lançamento da Turma Fundadora.

- `index.html`: a página e o teste de nível
- `img/carlos.jpg`: foto do professor
- `apps-script.gs`: script do Google Sheets que recebe os contatos (instalado à parte, não roda na Vercel)

## Antes de publicar

Preencha o bloco `CONFIG` no final do `index.html`:

| Chave | O que é |
|---|---|
| `WHATSAPP_VIP_URL` | Link de convite do grupo VIP |
| `LEADS_ENDPOINT` | URL `/exec` do Apps Script (sem isso, os contatos não são salvos) |
| `VIDEO_URL` | Vídeo do professor (YouTube, Vimeo ou .mp4) |
| `PRIVACIDADE_URL` / `CONTATO_URL` | Links do rodapé |

## Rodar localmente

```
python -m http.server 8765
```

## Deploy

Vercel, importando este repositório. Framework: "Other". Sem comando de build, diretório de saída: raiz.
