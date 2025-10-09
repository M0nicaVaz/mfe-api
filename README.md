# API (Next.js 15)

Backend Next.js responsável por expor as operações de transações utilizadas pelos microfrontends.

## Endpoints
- `GET /api/transactions` – lista todas as transações.
- `POST /api/transactions` – cria uma nova transação.
- `GET /api/transactions/:id` – busca transação por ID.
- `PUT /api/transactions/:id` – atualiza uma transação existente.
- `DELETE /api/transactions/:id` – remove uma transação.

As respostas seguem os tipos definidos em `shared/types`.

## Variáveis de ambiente
- `NEXT_PUBLIC_HOME_URL` – usada pelo mecanismo de proxy do host (default: `http://localhost:4444`).
- `CORS_ALLOW_ORIGIN` – lista separada por vírgula de origens permitidas. Use `*` para permitir todas.
- `PORT` – porta para o servidor (`5555` na configuração padrão).

Você pode definir essas variáveis em `api/.env.local` para desenvolvimento local.

## Desenvolvimento

### Sem Docker
```bash
npm install
npm run dev
```

O servidor sobe em `http://localhost:5555/api`.

### Com Docker
```bash
docker build -t mfe-api .
docker run \
  -p 5555:5555 \
  -e NEXT_PUBLIC_HOME_URL=http://localhost:4444 \
  -e CORS_ALLOW_ORIGIN=http://localhost:4444,http://localhost:7777 \
  -v $(pwd):/app \
  -v /app/node_modules \
  mfe-api
```

## Integração com o monorepo
- Reexporta tipos e seeds a partir do pacote `shared` (`shared/types`, `shared/data`).
- O `docker-compose.yml` da raiz já injeta as variáveis recomendadas.
