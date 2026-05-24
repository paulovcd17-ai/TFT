import { useEffect, useState } from "react";
import { initializeApp } from "firebase/app";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  onAuthStateChanged,
} from "firebase/auth";

import {
  getFirestore,
  collection,
  addDoc,
  onSnapshot,
  updateDoc,
  doc,
} from "firebase/firestore";

import { motion } from "framer-motion";

/* ================= FIREBASE ================= */
const firebaseConfig = {
  apiKey: "SUA_API_KEY",
  authDomain: "SEU_AUTH",
  projectId: "SEU_PROJECT",
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const provider = new GoogleAuthProvider();

/* ================= DISCORD ================= */
const discord = "https://discord.gg/leagueofhu3br";

/* ================= APP ================= */
export default function App() {
  const [user, setUser] = useState(null);
  const [view, setView] = useState("landing");

  const [name, setName] = useState("");
  const [riot, setRiot] = useState("");
  const [players, setPlayers] = useState([]);

  /* ================= LOGIN ================= */
  function login() {
    signInWithPopup(auth, provider);
  }

  useEffect(() => {
    onAuthStateChanged(auth, (u) => setUser(u));

    const unsub = onSnapshot(collection(db, "players"), (snap) => {
      setPlayers(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });

    return () => unsub();
  }, []);

  /* ================= CADASTRO ================= */
  async function registerPlayer() {
    if (!name || !riot) return;

    await addDoc(collection(db, "players"), {
      name,
      riot,
      points: 0,
      createdAt: Date.now(),
    });

    setView("lobby");
  }

  /* ================= PONTOS ================= */
  async function addPoints(player, value) {
    await updateDoc(doc(db, "players", player.id), {
      points: player.points + value,
    });
  }

  const ranking = [...players].sort((a, b) => b.points - a.points);

  /* ================= LANDING ================= */
  if (view === "landing") {
    return (
      <div style={styles.landing}>
        <div style={styles.glow} />

        <h1 style={styles.title}>👑 O REI DO TFT — HU3</h1>
        <p style={styles.subtitle}>
          Torneio oficial da comunidade — apenas 1 será coroado
        </p>

        <button onClick={login} style={styles.mainButton}>
          ENTRAR NO TORNEIO
        </button>

        <a href={discord} style={styles.discord}>
          Entrar no Discord HU3 💬
        </a>
      </div>
    );
  }

  /* ================= CADASTRO ================= */
  if (view === "register") {
    return (
      <div style={styles.page}>
        <h2>📝 Cadastro do Torneio</h2>

        <input
          placeholder="Seu nome"
          value={name}
          onChange={(e) => setName(e.target.value)}
          style={styles.input}
        />

        <input
          placeholder="Riot ID (ex: Nome#BR1)"
          value={riot}
          onChange={(e) => setRiot(e.target.value)}
          style={styles.input}
        />

        <button onClick={registerPlayer} style={styles.button}>
          Confirmar inscrição
        </button>
      </div>
    );
  }

  /* ================= LOBBY / TEMPO REAL ================= */
  return (
    <div style={styles.app}>
      {/* HEADER */}
      <div style={styles.header}>
        <h2>👑 O REI DO TFT — HU3</h2>

        <div style={{ display: "flex", gap: 10 }}>
          <button onClick={() => setView("lobby")}>Lobby</button>
          <button onClick={() => setView("rank")}>Ranking</button>
          <button onClick={() => setView("register")}>Entrar</button>
        </div>
      </div>

      {/* LOBBY */}
      {view === "lobby" && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          style={styles.card}
        >
          <h2>🏟️ Jogadores Inscritos (Tempo Real)</h2>

          {players.map((p) => (
            <div key={p.id} style={styles.player}>
              <b>{p.name}</b> — {p.riot}
              <br />
              ⭐ {p.points} pontos

              <div style={{ marginTop: 8 }}>
                {[8,7,6,5,4,3,2,1].map((v) => (
                  <button
                    key={v}
                    onClick={() => addPoints(p, v)}
                    style={{ marginRight: 5 }}
                  >
                    +{v}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </motion.div>
      )}

      {/* RANKING */}
      {view === "rank" && (
        <div style={styles.card}>
          <h2>🏆 Ranking do Torneio</h2>

          {ranking.map((p, i) => (
            <div key={p.id} style={styles.rank}>
              #{i + 1} {p.name} — {p.points} pts
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ================= ESTILO ESPORTS ================= */
const styles = {
  landing: {
    height: "100vh",
    background: "radial-gradient(circle at top,#0f0f1c,#05050a)",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    color: "white",
    textAlign: "center",
    position: "relative",
  },

  glow: {
    position: "absolute",
    width: 600,
    height: 600,
    background: "gold",
    filter: "blur(200px)",
    opacity: 0.15,
  },

  title: {
    fontSize: 38,
    fontWeight: "bold",
    textShadow: "0 0 20px gold",
  },

  subtitle: {
    marginTop: 10,
    opacity: 0.7,
  },

  mainButton: {
    marginTop: 30,
    padding: "15px 30px",
    background: "gold",
    border: "none",
    borderRadius: 10,
    fontWeight: "bold",
    cursor: "pointer",
  },

  discord: {
    marginTop: 15,
    color: "#5865F2",
    textDecoration: "none",
  },

  app: {
    minHeight: "100vh",
    background: "#0b0b12",
    color: "white",
    padding: 20,
  },

  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },

  card: {
    background: "#151520",
    padding: 20,
    borderRadius: 12,
  },

  input: {
    width: "100%",
    padding: 10,
    margin: 8,
  },

  button: {
    padding: 12,
    background: "green",
    color: "white",
    border: "none",
  },

  player: {
    background: "#222",
    padding: 10,
    marginTop: 10,
    borderRadius: 10,
  },

  rank: {
    padding: 10,
    borderBottom: "1px solid #333",
  },
};