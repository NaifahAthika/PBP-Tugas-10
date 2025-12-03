import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  Button,
  ActivityIndicator,
  StyleSheet,
  FlatList,
} from "react-native";

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";

import { collection, getDocs } from "firebase/firestore";

import { auth, db } from "../firebaseConfig";
import { saveUser, getUser, clearUser } from "../storage";

type Mahasiswa = {
  id: string;
  nama: string;
  nim: string;
  jurusan: string;
  angkatan: string;
};

export default function HomeScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [currentUser, setCurrentUser] = useState<any>(null);
  const [loadingUser, setLoadingUser] = useState(true);

  const [mahasiswa, setMahasiswa] = useState<Mahasiswa[]>([]);
  const [loadingMhs, setLoadingMhs] = useState(false);

  // cek user tersimpan di AsyncStorage
  useEffect(() => {
    const loadUser = async () => {
      const stored = await getUser();
      if (stored) {
        setCurrentUser(stored);
      }
      setLoadingUser(false);
    };
    loadUser();
  }, []);

  const handleRegister = async () => {
    try {
      const res = await createUserWithEmailAndPassword(auth, email, password);
      const user = { uid: res.user.uid, email: res.user.email };
      await saveUser(user);
      setCurrentUser(user);
      setEmail("");
      setPassword("");
      alert("Registrasi akun mahasiswa berhasil");
    } catch (e: any) {
      alert(e.message);
    }
  };

  const handleLogin = async () => {
    try {
      const res = await signInWithEmailAndPassword(auth, email, password);
      const user = { uid: res.user.uid, email: res.user.email };
      await saveUser(user);
      setCurrentUser(user);
      setEmail("");
      setPassword("");
      alert("Login berhasil");
    } catch (e: any) {
      alert(e.message);
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    await clearUser();
    setCurrentUser(null);
    setMahasiswa([]);
  };

  const fetchMahasiswa = async () => {
    try {
      setLoadingMhs(true);

      const snap = await getDocs(collection(db, "mahasiswa"));

      const data: Mahasiswa[] = snap.docs.map((doc) => {
        const d: any = doc.data();
        return {
          id: doc.id,
          nama: d.nama,
          nim: d.nim,
          jurusan: d.jurusan,
          angkatan: d.angkatan,
        };
      });

      setMahasiswa(data);
    } catch (e) {
      console.log("Error fetch mahasiswa:", e);
      alert("Gagal mengambil data mahasiswa");
    } finally {
      setLoadingMhs(false);
    }
  };

  if (loadingUser) {
    return (
      <View style={styles.center}>
        <ActivityIndicator />
        <Text>Memuat sesi pengguna...</Text>
      </View>
    );
  }

  // BELUM LOGIN
  if (!currentUser) {
    return (
      <View style={styles.screen}>
        <View style={styles.card}>
          <Text style={styles.appName}>Sistem Login Mahasiswa</Text>

          <View style={styles.spacer} />

          <Text style={styles.label}>Email</Text>
          <TextInput
            style={styles.input}
            placeholderTextColor="#999"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
          />

          <Text style={styles.label}>Password</Text>
          <TextInput
            style={styles.input}
            placeholderTextColor="#999"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />

          <View style={styles.buttonRow}>
            <View style={styles.buttonWrapper}>
              <Button title="Register" onPress={handleRegister} />
            </View>
            <View style={styles.buttonWrapper}>
              <Button title="Login" onPress={handleLogin} />
            </View>
          </View>
        </View>

        <Text style={styles.footerText}>
        </Text>
      </View>
    );
  }

  // SUDAH LOGIN
  return (
    <View style={styles.screen}>
      <View style={styles.card}>
        <Text style={styles.appName}>Data Mahasiswa</Text>
        <Text style={styles.subtitle}>
          Pengguna aktif: {currentUser.email}
        </Text>

        <View style={styles.spacer} />

        <Button title="Logout" onPress={handleLogout} />
        <View style={{ height: 12 }} />
        <Button title="Load Data Mahasiswa" onPress={fetchMahasiswa} />

        {loadingMhs && (
          <View style={{ marginTop: 8 }}>
            <ActivityIndicator />
          </View>
        )}

        <FlatList
          style={{ marginTop: 16 }}
          data={mahasiswa}
          keyExtractor={(item) => item.id}
          contentContainerStyle={
            mahasiswa.length === 0 ? styles.emptyContainer : undefined
          }
          ListEmptyComponent={
            <Text style={styles.emptyText}>
              Belum ada data mahasiswa. Tambahkan data di Firestore lalu tekan
              "Load Data Mahasiswa".
            </Text>
          }
          renderItem={({ item, index }) => (
            <View style={styles.cardList}>
              <Text style={styles.mhsName}>
                {item.nama}
              </Text>
              <Text style={styles.mhsLine}>
                NIM: <Text style={styles.mhsValue}>{item.nim}</Text>
              </Text>
              <Text style={styles.mhsLine}>
                Jurusan: <Text style={styles.mhsValue}>{item.jurusan}</Text>
              </Text>
              <Text style={styles.mhsLine}>
                Angkatan: <Text style={styles.mhsValue}>{item.angkatan}</Text>
              </Text>
            </View>
          )}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  // layout umum
  screen: {
    flex: 1,
    backgroundColor: "#f2f4f7",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 16,
  },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },

  // kartu utama
  card: {
    width: "100%",
    maxWidth: 380,
    backgroundColor: "white",
    borderRadius: 16,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 4,
  },

  // teks judul & subjudul
  appName: {
    fontSize: 22,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: "#666",
    textAlign: "center",
  },

  spacer: { height: 20 },

  // form
  label: {
    fontSize: 14,
    marginBottom: 4,
    fontWeight: "600",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    backgroundColor: "#fafafa",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    marginBottom: 12,
    fontSize: 14,
  },

  // tombol register & login sejajar
  buttonRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 8,
    marginTop: 4,
  },
  buttonWrapper: {
    flex: 1,
  },

  footerText: {
    marginTop: 16,
    fontSize: 12,
    color: "#888",
    textAlign: "center",
  },

  // list mahasiswa
  cardList: {
    padding: 12,
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    marginBottom: 8,
    backgroundColor: "#fafafa",
  },
  mhsName: {
    fontWeight: "bold",
    fontSize: 16,
    marginBottom: 4,
  },
  mhsLine: {
    fontSize: 14,
    color: "#444",
  },
  mhsValue: {
    fontWeight: "500",
  },
  emptyContainer: {
    paddingVertical: 12,
  },
  emptyText: {
    fontSize: 13,
    color: "#777",
    textAlign: "center",
  },
});
