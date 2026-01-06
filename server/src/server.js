
// IMPORTAÇÕES E CONFIGURAÇÕES

const express = require("express");
const cors = require("cors");
const app = express();
const pool = require("./db");

app.use(cors());
app.use(express.json());

console.log("SERVER.JS CARREGADO");


// TESTES


// API online
app.get("/", (req, res) => {
  res.send("API funcionando");
});

// Teste banco
app.get("/teste", async (req, res) => {
  try {
    const result = await pool.query("SELECT NOW()");
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// USUÁRIOS


// Criar usuário
app.post("/usuarios", async (req, res) => {
  const { name, email, password, tag } = req.body;

  if (!name || !email || !password || !tag) {
    return res.status(400).json({
      error: "Todos os campos são obrigatórios",
    });
  }

  try {
    const result = await pool.query(
      `
      INSERT INTO usuario (name, email, password, tag)
      VALUES ($1, $2, $3, $4)
      RETURNING id, name, email, tag
      `,
      [name, email, password, tag]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    if (err.code === "23505") {
      return res.status(400).json({ error: "Email já cadastrado" });
    }
    res.status(500).json({ error: "Erro ao criar usuário" });
  }
});

// Listar usuários (admin)
app.get("/usuarios", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT id, name, email, tag FROM usuario"
    );
    res.json(result.rows);
  } catch {
    res.status(500).json({ error: "Erro ao listar usuários" });
  }
});


// LOGIN


app.post("/login", async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      error: "Email e senha são obrigatórios",
    });
  }

  try {
    const result = await pool.query(
      "SELECT id, name, email, password, tag FROM usuario WHERE email = $1",
      [email]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({
        error: "Email ou senha inválidos",
      });
    }

    const usuario = result.rows[0];

    if (usuario.password !== password) {
      return res.status(401).json({
        error: "Email ou senha inválidos",
      });
    }

    res.json({
      message: "Login realizado com sucesso",
      usuario: {
        id: usuario.id,
        name: usuario.name,
        email: usuario.email,
        tag: usuario.tag,
      },
    });
  } catch (err) {
    res.status(500).json({ error: "Erro no login" });
  }
});


// PETS


// Cadastrar pet
app.post("/pets", async (req, res) => {
  const { nome, especie, raca, idade, dono } = req.body;

  if (!nome || !especie || !raca || !idade || !dono) {
    return res.status(400).json({
      error: "Todos os campos são obrigatórios",
    });
  }

  try {
    const result = await pool.query(
      `
      INSERT INTO pets (nome, especie, raca, idade, dono)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *
      `,
      [nome, especie, raca, idade, dono]
    );

    res.status(201).json(result.rows[0]);
  } catch {
    res.status(500).json({ error: "Erro ao cadastrar pet" });
  }
});

// Listar pets do usuário
app.get("/pets/usuario/:dono", async (req, res) => {
  const { dono } = req.params;

  try {
    const result = await pool.query(
      "SELECT * FROM pets WHERE dono = $1 ORDER BY nome",
      [dono]
    );

    res.json(result.rows);
  } catch {
    res.status(500).json({ error: "Erro ao listar pets" });
  }
});


// SERVIÇOS


app.get("/servicos", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT id, name FROM servico ORDER BY id"
    );
    res.json(result.rows);
  } catch {
    res.status(500).json({ error: "Erro ao listar serviços" });
  }
});


// AGENDAMENTOS / PEDIDOS


// Criar agendamento
app.post("/pedidos", async (req, res) => {
  const { usuario_id, pet_id, servico_id, agendamento } = req.body;

  if (!usuario_id || !pet_id || !servico_id || !agendamento) {
    return res.status(400).json({
      error: "Todos os campos são obrigatórios",
    });
  }

  try {
    const conflito = await pool.query(
      "SELECT 1 FROM pedido WHERE agendamento = $1",
      [agendamento]
    );

    if (conflito.rows.length > 0) {
      return res.status(400).json({
        error: "Horário indisponível",
      });
    }

    const result = await pool.query(
      `
      INSERT INTO pedido (usuario_id, pet_id, servico_id, status_id, agendamento)
      VALUES ($1, $2, $3, 1, $4)
      RETURNING *
      `,
      [usuario_id, pet_id, servico_id, agendamento]
    );

    res.status(201).json(result.rows[0]);
  } catch {
    res.status(500).json({ error: "Erro ao criar agendamento" });
  }
});

// Listar pedidos do usuário
app.get("/pedidos/usuario/:usuario_id", async (req, res) => {
  const { usuario_id } = req.params;

  try {
    const result = await pool.query(
      `
      SELECT
        p.id,
        pt.nome AS pet,
        s.name AS servico,
        st.name AS status,
        p.agendamento
      FROM pedido p
      JOIN pets pt ON pt.id = p.pet_id
      JOIN servico s ON s.id = p.servico_id
      JOIN status st ON st.id = p.status_id
      WHERE p.usuario_id = $1
      ORDER BY p.agendamento DESC
      `,
      [usuario_id]
    );

    res.json(result.rows);
  } catch {
    res.status(500).json({ error: "Erro ao listar agendamentos" });
  }
});

// Listar pedidos (ADMIN)
app.get("/pedidos", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        p.id,
        u.name AS usuario,
        COALESCE(pt.nome, '—') AS pet,
        s.name AS servico,
        st.id AS status_id,
        st.name AS status,
        p.agendamento
      FROM pedido p
      JOIN usuario u ON u.id = p.usuario_id
      LEFT JOIN pets pt ON pt.id = p.pet_id
      JOIN servico s ON s.id = p.servico_id
      JOIN status st ON st.id = p.status_id
      ORDER BY p.agendamento
    `);

    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Erro ao listar pedidos" });
  }
});


// AÇÕES DO ADMIN


// Admin aceita ou recusa pedido
app.put("/pedidos/:id/admin-status", async (req, res) => {
  const pedidoId = Number(req.params.id);
  const { usuario_id, status_id } = req.body;

  if (!usuario_id || !status_id) {
    return res.status(400).json({
      error: "usuario_id e status_id são obrigatórios",
    });
  }

  try {
    const user = await pool.query(
      "SELECT tag FROM usuario WHERE id = $1",
      [usuario_id]
    );

    if (user.rows[0].tag !== "admin") {
      return res.status(403).json({
        error: "Apenas administradores",
      });
    }

    const pedido = await pool.query(
      "SELECT status_id FROM pedido WHERE id = $1",
      [pedidoId]
    );

    if (pedido.rows[0].status_id !== 1) {
      return res.status(400).json({
        error: "Pedido não pode ser alterado",
      });
    }

    await pool.query(
      "UPDATE pedido SET status_id = $1 WHERE id = $2",
      [status_id, pedidoId]
    );

    res.json({ message: "Status atualizado" });
  } catch {
    res.status(500).json({ error: "Erro ao atualizar status" });
  }
});


// CANCELAMENTO (USUÁRIO)


app.put("/pedidos/:id/cancelar", async (req, res) => {
  const pedidoId = Number(req.params.id);
  const { usuario_id } = req.body;

  try {
    const pedido = await pool.query(
      "SELECT usuario_id, status_id FROM pedido WHERE id = $1",
      [pedidoId]
    );

    if (pedido.rows[0].usuario_id !== usuario_id) {
      return res.status(403).json({
        error: "Você não pode cancelar este pedido",
      });
    }

    if (pedido.rows[0].status_id !== 1) {
      return res.status(400).json({
        error: "Apenas pedidos pendentes podem ser cancelados",
      });
    }

    await pool.query(
      "UPDATE pedido SET status_id = 4 WHERE id = $1",
      [pedidoId]
    );

    res.json({ message: "Agendamento cancelado" });
  } catch {
    res.status(500).json({ error: "Erro ao cancelar agendamento" });
  }
});


// SERVIDOR

app.listen(3001, () => {
  console.log("Servidor rodando na porta 3001");
});
