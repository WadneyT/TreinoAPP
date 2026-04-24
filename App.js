import { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  Image,
  StyleSheet,
  ActivityIndicator
} from 'react-native';
import axios from 'axios';

export default function App() {
  const [treino, setTreino] = useState([]);
  const [musculo, setMusculo] = useState('back');
  const [loading, setLoading] = useState(false);
  const [imgErro, setImgErro] = useState({});

  const embaralhar = (arr) => arr.sort(() => 0.5 - Math.random());

  const imagensMusculo = {
    back: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRQtfnbdTXF8vCVJ209Y_OlsI_6XPjMWgrSGw&s',
    chest: 'https://www.esportelandia.com.br/app/uploads/2023/11/bench.jpg',
    legs: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTBd9A5npXB84v2HZRCA8I2-U2roIV4A1A6cg&s',
  };

  const traduzirExercicio = (nome) => {
    const traducoes = {
      'barbell bench press': 'Supino com barra',
      'barbell wide bench press': 'Supino aberto com barra',
      'barbell decline bench press': 'Supino declinado',
      'assisted chest dip (kneeling)': 'Mergulho assistido',
      'assisted pull-up': 'Barra assistida'
    };

    return traducoes[nome.toLowerCase()] || nome;
  };

  const gerarTreino = async (parte) => {
    try {
      setLoading(true);
      setMusculo(parte);

      const res = await axios.get(
        `https://exercisedb.p.rapidapi.com/exercises/bodyPart/${parte}?limit=10`,
        {
          headers: {
            'X-RapidAPI-Key': process.env.EXPO_PUBLIC_API_KEY,
            'X-RapidAPI-Host': 'exercisedb.p.rapidapi.com'
          }
        }
      );

      const selecionados = embaralhar(res.data).slice(0, 5);
      setTreino(selecionados);
      setImgErro({}); // reset erro de imagem

    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  const renderBotao = (nome, valor) => (
    <TouchableOpacity
      style={[
        styles.botao,
        musculo === valor && styles.botaoAtivo
      ]}
      onPress={() => gerarTreino(valor)}
    >
      <Text style={[
        styles.textoBotao,
        musculo === valor && styles.textoAtivo
      ]}>
        {nome}
      </Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>

      <Text style={styles.titulo}>UEG - FitApp</Text>
      <Text style={styles.subtitulo}>Monte seu treino em segundos(mas sempre vai ser o mesmo)</Text>

      {/* Banner */}
      <Image
        source={{ uri: imagensMusculo[musculo] }}
        style={styles.banner}
      />

      {/* Botões */}
      <View style={styles.botoes}>
        {renderBotao('Costas', 'back')}
        {renderBotao('Peito', 'chest')}
        {renderBotao('Perna', 'legs')}
      </View>

      {/* Loading */}
      {loading && (
        <ActivityIndicator size="large" color="#22c55e" />
      )}

      {/* Lista */}
      <FlatList
        data={treino}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingBottom: 20 }}
        renderItem={({ item }) => (
          <View style={styles.card}>

            <Image
              source={{
                uri: imgErro[item.id]
                  ? imagensMusculo[musculo]
                  : item.gifUrl?.replace('http://', 'https://')
              }}
              style={styles.imagem}
              resizeMode="cover"
              onError={() =>
                setImgErro((prev) => ({ ...prev, [item.id]: true }))
              }
            />

            <View style={styles.textoContainer}>
              <Text style={styles.nome}>
                {traduzirExercicio(item.name)}
              </Text>

              <Text style={styles.info}>
                Equipamento: {item.equipment}
              </Text>
            </View>

          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
    paddingTop: 50,
    paddingHorizontal: 15
  },

  titulo: {
    fontSize: 26,
    color: '#fff',
    fontWeight: 'bold',
    textAlign: 'center'
  },

  subtitulo: {
    color: '#94a3b8',
    textAlign: 'center',
    marginBottom: 15
  },

  banner: {
    width: '100%',
    height: 150,
    borderRadius: 15,
    marginBottom: 15
  },

  botoes: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 15
  },

  botao: {
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 20,
    backgroundColor: '#1e293b'
  },

  botaoAtivo: {
    backgroundColor: '#22c55e'
  },

  textoBotao: {
    color: '#cbd5f5',
    fontWeight: 'bold'
  },

  textoAtivo: {
    color: '#fff'
  },

  card: {
    backgroundColor: '#1e293b',
    borderRadius: 15,
    marginBottom: 15,
    overflow: 'hidden',
    elevation: 5
  },

  imagem: {
    width: '100%',
    height: 160
  },

  textoContainer: {
    padding: 12
  },

  nome: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    textTransform: 'capitalize'
  },

  info: {
    color: '#94a3b8',
    fontSize: 12,
    marginTop: 5
  }
});
