import React, { useState } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  TextInput, 
  TouchableOpacity, 
  ScrollView, 
  Linking, 
  Alert,
  Modal
} from 'react-native';


interface Ordem {
  id: string;
  cliente: string;
  telefone: string;
  defeito: string;
  status: 'Pendente' | 'Pronto';
}

interface Produto {
  id: string;
  nome: string;
  quantidade: number;
}

export default function App() {
  
  const [modalEstoqueVisivel, setModalEstoqueVisivel] = useState(false);
  const [estoque, setEstoque] = useState<Produto[]>([
    { id: '1', nome: 'Telas', quantidade: 5 },
    { id: '2', nome: 'Baterias', quantidade: 10 },
    { id: '3', nome: 'Conectores de Carga', quantidade: 15 },
    { id: '4', nome: 'Películas', quantidade: 30 },
  ]);

 
  const [cliente, setCliente] = useState<string>('');
  const [telefone, setTelefone] = useState<string>('');
  const [defeito, setDefeito] = useState<string>('');
  const [ordens, setOrdens] = useState<Ordem[]>([]);



 
  const aplicarMascaraTelefone = (texto: string) => {
   
    let valor = texto.replace(/\D/g, '');
    
    
    valor = valor.replace(/^(\d{2})(\d)/g, '($1) $2');
    valor = valor.replace(/(\d)(\d{4})$/, '$1-$2');
    
    setTelefone(valor);
  };

 
  const atualizarEstoque = (id: string, operacao: 'add' | 'sub') => {
    setEstoque(estoque.map(item => {
      if (item.id === id) {
        const novaQtd = operacao === 'add' ? item.quantidade + 1 : item.quantidade - 1;
        return { ...item, quantidade: novaQtd < 0 ? 0 : novaQtd };  
      }
      return item;
    }));
  };

  const enviarWhatsApp = (numero: string, mensagem: string) => {
    
    const numeroFormatado = numero.replace(/\D/g, '');
    const url = `whatsapp://send?phone=55${numeroFormatado}&text=${encodeURIComponent(mensagem)}`;
    
    Linking.canOpenURL(url).then(supported => {
      if (supported) {
        Linking.openURL(url);
      } else {
        Alert.alert('Erro', 'WhatsApp não está instalado neste dispositivo.');
      }
    });
  };

  const adicionarOrdem = () => {
    
    if (!cliente || telefone.length < 14 || !defeito) {
      Alert.alert('Atenção', 'Preencha todos os campos corretamente com um telefone válido!');
      return;
    }

    const novaOrdem: Ordem = {
      id: Math.random().toString(),
      cliente,
      telefone,
      defeito,
      status: 'Pendente',
    };

    setOrdens([...ordens, novaOrdem]);

    const msgEntrada = `Olá ${cliente}! 📱\nRecebemos seu aparelho na nossa assistência.\n\n*Defeito relatado:* ${defeito}\n\nAssim que o conserto for finalizado, avisaremos por aqui. Guarde esta mensagem como seu comprovante digital! 🛠️`;
    
    enviarWhatsApp(telefone, msgEntrada);

    setCliente('');
    setTelefone('');
    setDefeito('');
  };

  const finalizarConserto = (id: string, numeroCliente: string, nomeCliente: string) => {
    const ordensAtualizadas = ordens.map((ordem) => 
      ordem.id === id ? { ...ordem, status: 'Pronto' as const } : ordem
    );
    setOrdens(ordensAtualizadas);

    const msgSaida = `Boas notícias, ${nomeCliente}! 🎉\n\nSeu celular está consertado e pronto para ser retirado na nossa loja. Te aguardamos! 🚀`;
    
    enviarWhatsApp(numeroCliente, msgSaida);
  };

  return (
    <View style={styles.container}>
      
      <View style={styles.header}>
        <Text style={styles.headerTitle}>HERCOLLIS CELL</Text>
        
        
        <TouchableOpacity 
          style={styles.estoqueButtonTop} 
          onPress={() => setModalEstoqueVisivel(true)}
        >
          <Text style={styles.estoqueButtonTopText}>📦 Ver Estoque</Text>
        </TouchableOpacity>
      </View>

     
      <ScrollView style={styles.content} keyboardShouldPersistTaps="handled">
        
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Nova Entrada</Text>
          
          <TextInput
            style={styles.input}
            placeholder="Nome do Cliente"
            placeholderTextColor="#888"
            value={cliente}
            onChangeText={setCliente}
          />
          <TextInput
            style={styles.input}
            placeholder="WhatsApp (ex: (11) 99999-9999)"
            placeholderTextColor="#888"
            keyboardType="numeric" 
            value={telefone}
            onChangeText={aplicarMascaraTelefone} 
          />
          <TextInput
            style={styles.input}
            placeholder="Defeito (ex: Tela Quebrada)"
            placeholderTextColor="#888"
            value={defeito}
            onChangeText={setDefeito}
          />

          <TouchableOpacity style={styles.button} onPress={adicionarOrdem}>
            <Text style={styles.buttonText}>CADASTRAR E AVISAR CLIENTE</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.sectionTitle}>Aparelhos na Bancada</Text>
        
        {ordens.length === 0 ? (
          <Text style={styles.emptyText}>Nenhum aparelho no momento.</Text>
        ) : (
          ordens.map((ordem) => (
            <View key={ordem.id} style={[styles.osCard, ordem.status === 'Pronto' ? styles.osCardPronto : {}]}>
              <View style={styles.osInfo}>
                <Text style={styles.osCliente}>{ordem.cliente}</Text>
                <Text style={styles.osDefeito}>Defeito: {ordem.defeito}</Text>
                <Text style={styles.osStatus}>Status: {ordem.status}</Text>
              </View>
              
              {ordem.status === 'Pendente' && (
                <TouchableOpacity 
                  style={styles.actionButton}
                  onPress={() => finalizarConserto(ordem.id, ordem.telefone, ordem.cliente)}
                >
                  <Text style={styles.actionButtonText}>PRONTO!</Text>
                </TouchableOpacity>
              )}
            </View>
          ))
        )}
      </ScrollView>

      <Modal
        animationType="slide"
        transparent={true}
        visible={modalEstoqueVisivel}
        onRequestClose={() => setModalEstoqueVisivel(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>📦 Controle de Estoque</Text>
            
            {estoque.map((produto) => (
              <View key={produto.id} style={styles.produtoContainer}>
                <Text style={styles.produtoNome}>{produto.nome}</Text>
                
                <View style={styles.controlesEstoque}>
                  <TouchableOpacity 
                    style={styles.btnEstoque} 
                    onPress={() => atualizarEstoque(produto.id, 'sub')}
                  >
                    <Text style={styles.btnEstoqueText}>-</Text>
                  </TouchableOpacity>
                  
                  <Text style={styles.produtoQtd}>{produto.quantidade}</Text>
                  
                  <TouchableOpacity 
                    style={styles.btnEstoque} 
                    onPress={() => atualizarEstoque(produto.id, 'add')}
                  >
                    <Text style={styles.btnEstoqueText}>+</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}

            <TouchableOpacity 
              style={styles.closeModalButton} 
              onPress={() => setModalEstoqueVisivel(false)}
            >
              <Text style={styles.closeModalButtonText}>FECHAR ESTOQUE</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

    </View>
  );
}



const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0a0a',
  },
  header: {
    backgroundColor: '#1a1a1a',
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
    borderBottomWidth: 2,
    borderBottomColor: '#FFD700',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    color: '#FFD700',
    fontSize: 22,
    fontWeight: 'bold',
  },
  estoqueButtonTop: {
    backgroundColor: '#333',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#FFD700',
  },
  estoqueButtonTopText: {
    color: '#FFD700',
    fontWeight: 'bold',
    fontSize: 14,
  },
  content: {
    padding: 20,
  },
  card: {
    backgroundColor: '#1a1a1a',
    padding: 20,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#333',
    marginBottom: 30,
  },
  cardTitle: {
    color: '#FFD700',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  input: {
    backgroundColor: '#2a2a2a',
    color: '#fff',
    borderRadius: 8,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#444',
    fontSize: 16,
  },
  button: {
    backgroundColor: '#FFD700',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
  },
  buttonText: {
    color: '#000',
    fontWeight: 'bold',
    fontSize: 14,
  },
  sectionTitle: {
    color: '#FFD700',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  emptyText: {
    color: '#888',
    textAlign: 'center',
    marginTop: 20,
    fontStyle: 'italic',
  },
  osCard: {
    backgroundColor: '#1a1a1a',
    padding: 15,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#333',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  osCardPronto: {
    borderColor: '#00FF00',
  },
  osInfo: {
    flex: 1,
    paddingRight: 10,
  },
  osCliente: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  osDefeito: {
    color: '#ccc',
    fontSize: 14,
    marginBottom: 4,
  },
  osStatus: {
    color: '#FFD700',
    fontSize: 12,
    fontWeight: 'bold',
  },
  actionButton: {
    backgroundColor: '#00FF00',
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 5,
  },
  actionButtonText: {
    color: '#000',
    fontWeight: 'bold',
    fontSize: 12,
  },
  
  
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#1a1a1a',
    width: '100%',
    borderRadius: 10,
    padding: 20,
    borderWidth: 1,
    borderColor: '#FFD700',
  },
  modalTitle: {
    color: '#FFD700',
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  produtoContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#2a2a2a',
    padding: 12,
    borderRadius: 8,
    marginBottom: 10,
  },
  produtoNome: {
    color: '#fff',
    fontSize: 16,
    flex: 1,
  },
  controlesEstoque: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  btnEstoque: {
    backgroundColor: '#333',
    width: 35,
    height: 35,
    borderRadius: 17.5,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#FFD700',
  },
  btnEstoqueText: {
    color: '#FFD700',
    fontSize: 20,
    fontWeight: 'bold',
  },
  produtoQtd: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    marginHorizontal: 15,
    width: 25,
    textAlign: 'center',
  },
  closeModalButton: {
    backgroundColor: '#333',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 20,
    borderWidth: 1,
    borderColor: '#888',
  },
  closeModalButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
  }
});