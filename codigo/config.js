/* =====================================================================
   AJUSTES DO PAPAI
   Pode mudar o que está entre aspas e os números. Salve e suba de novo.
   (Quase tudo isto também dá para mudar dentro do jogo, segurando a
   estrelinha do menu por 3 segundos.)
   ===================================================================== */
const CONFIG = {
  nome: 'CECÍLIA',                // de 2 a 10 letras
  vila: 'Cecília World',          // nome do jogo (aparece no começo)
  cidade: 'Cidade Vagalume',      // nome da cidade
  minutosAteANoite: 15,           // tempo de jogo até a cidade ficar com sono (0 = nunca)
  minutosDeDescanso: 20,          // depois de dormir, quanto tempo até o sol nascer
  legendas: true,                 // mostra a fala escrita embaixo
  volumeMusica: 0.5,
  volumeEfeitos: 0.9,
  volumeVoz: 1,

  // Se você colocar arquivos de voz na pasta "sons", escreva aqui o nome
  // de cada um com a terminação. Exemplo: ['prefeito_chegada.mp3', 'num_1.mp3']
  vozesGravadas: [],

  // Quem fala o quê. {nome} vira o nome dela e {cidade} o nome da cidade.
  falas: {
    // história
    prefeito_carta: 'Oi, {nome}! Aqui é o prefeito. As luzes da nossa cidade apagaram!',
    prefeito_carta2: 'Só você consegue acender tudo de novo. Vem para a {cidade}?',
    guia_roupa: 'Como você quer se vestir hoje? Pode misturar tudo!',
    guia_mala: 'Vamos fazer a mala! Escolhe três brinquedos.',
    guia_viagem: 'Lá vamos nós!',
    guia_mapa: 'Olha, tem uma luz piscando! Vamos lá?',
    guia_luz: 'Você acendeu uma luz da cidade!',
    guia_livre: 'Agora a cidade é sua. Pode brincar onde quiser!',
    guia_presente: 'Você ganhou um presente! Qual dos dois você quer?',
    // a cidade nova
    guia_chegou: 'Chegamos! Mas a cidade está toda apagada.', guia_estacao: 'Vamos para a Estação de Luz? É a casinha da lâmpada!', guia_escuro: 'Aqui ainda está escuro. Primeiro vamos acender a luz!', guia_luz_ok: 'A luz voltou! Olha que cidade linda!', guia_missao: 'Olha, tem gente precisando de você!', guia_escada: 'É lá em cima! Vamos pela escada rolante?', guia_roda: 'Uau! Dá para ver a cidade inteira daqui!', casa_estreia: 'Esta é a sua casa! Toca na porta para abrir com a chave.',
    luz_1: 'Que bom que você veio! Aqui é a Estação de Luz.', luz_2: 'Os fios se soltaram! Liga cada fio na sua cor.', luz_3: 'Muito bem! Agora puxa a alavanca vermelha!', luz_4: 'A luz acendeu! Você salvou a cidade!', luz_5: 'Toma estas cinco moedas. Você mereceu!',
    cor_0: 'vermelho', cor_1: 'amarelo', cor_2: 'azul', cor_3: 'verde', cor_4: 'cor-de-rosa',
    // quem está chamando no mapa, para ela saber aonde ir
    vem_casa: 'O carteiro está chamando você, na sua casa!', vem_estacao: 'Estão chamando você na estação de luz!', vem_fazenda: 'O fazendeiro está chamando você!', vem_escola: 'A professora está chamando você!', vem_ciencia: 'O cientista está chamando você!', vem_hospital: 'Estão chamando você no hospital!', vem_prefeitura: 'O prefeito está chamando você!', vem_diversoes: 'Estão chamando você no parque de diversões!', vem_floresta: 'Estão chamando você na floresta!', vem_padaria: 'A Dona Fubá está chamando você!', vem_shopping: 'Estão chamando você no shopping!',
    vem_parque: 'Estão chamando você no parque!', vem_policia: 'Estão chamando você na polícia!', vem_bombeiros: 'O bombeiro está chamando você!', vem_carros: 'Estão chamando você na loja de carros!', vem_palco: 'A Nina está chamando você, no palco!', vem_vovo: 'A vovó está chamando você!', vem_amigos: 'Os seus amigos estão chamando você!', vem_vet: 'A veterinária está chamando você!', vem_vizinha: 'Estão chamando você na casa da Bia!', vem_praia: 'Estão chamando você na praia!', vem_roupa: 'Quando terminar de se arrumar, toca no Vem!',
    ajuda_1: 'Oi! Você pode me ajudar?', ajuda_2: 'Que bom que você chegou! Me ajuda?', ajuda_3: 'Oi, amiga! Tenho uma missão para você!',
    oi_fazendeiro: 'Bem-vinda à fazenda! Pode colher o que quiser.', oi_salvavidas: 'Oi! O mar está calminho hoje.', oi_florista: 'Oi! O parque está cheio de flores.', oi_magica: 'Olá! Bem-vinda ao circo!', oi_floresta: 'Oi! Vem ver os bichos da floresta.', oi_prof: 'Bom dia! Pode desenhar no quadro, se quiser.', oi_cient: 'Oi! Aqui a gente faz experiências!', oi_medica: 'Oi! Aqui a gente cuida de todo mundo.', oi_vet: 'Oi! Aqui eu cuido dos bichinhos.', oi_prefeito: 'Bem-vinda à prefeitura!', oi_palco: 'Oi! Quer fazer um show comigo?', oi_carros: 'Oi! Quer escolher um carro bem bonito?', oi_vovo: 'Entra, meu amor! A casa é sua.', oi_leo: 'Oi! Que bom que você veio brincar!', oi_bia: 'Oi! Quer ver a minha casa?', oi_shopping: 'Bem-vinda ao shopping! Tem muita coisa legal.',
    // o cachorro
    cao_oi: 'Vamos cuidar dele? Ele precisa de comida, água e carinho.', cao_escolhe: 'O que você quer fazer primeiro?', cao_agora: 'E agora, o que mais ele precisa?', cao_ossos: 'Toca na caixa para pôr os ossinhos. Depois aperta a patinha.', cao_agua: 'Segura o dedo para despejar a água, e solta quando chegar no verde!', cao_transborda: 'Opa, transbordou! Tenta de novo.', cao_carinho: 'Passa o dedo nele para fazer carinho!', cao_pulga: 'Ih, ele está se coçando! São pulguinhas!', cao_vet: 'O seu cachorrinho está com pulgas. Vamos cuidar dele juntas?', cao_remedio: 'Remédio é só com um adulto. Eu te ajudo! São três gotinhas.', cao_banho: 'Agora é hora do banho! Esfrega bem com a esponja.', cao_chuveiro: 'Agora tira a espuma com o chuveirinho. As pulgas vão pular fora!', cao_tchau: 'Tchau, pulguinhas!', cao_seca: 'Agora seca ele com a toalha!', cao_remedio2: 'Mais três gotinhas, para as pulgas não voltarem.', cao_limpo: 'Que cachorrinho lindo e cheiroso!', cao_nome: 'Como ele vai se chamar? Escolhe um nome!',
    // o dono do cachorro
    dono_1: 'Oi, {nome}! Preciso da sua ajuda.', dono_2: 'Um senhor perdeu um cachorrinho marrom, de coleira azul.', dono_3: 'Qual destas fotos é a dele?', dono_4: 'É igualzinho ao seu! Ele está esperando lá no parque.', dono_5: 'Segue as pegadas, na ordem dos números!', dono_6: 'Será que é ele? O meu cachorrinho!', dono_7: 'Que saudade! E como você está bonito e bem cuidado!', dono_8: 'Eu já estou velhinho, e ele gosta muito de correr.', dono_9: 'Olha como ele está feliz com você.', dono_10: 'Fica com ele, minha filha! E vem me visitar com ele, combinado?', dono_11: 'Agora ele é seu de verdade! E você ganhou um amigo novo.',
    // lições
    lic_demais: 'Tem demais! Tira um pouquinho.', lic_falta: 'Ainda falta! Conta de novo.', lic_cor: 'Essa cor é de outro número!', lic_passou: 'Passou! Tira uma moeda.', lic_igual: 'Ainda não está igual. Toca em quem tem mais para tirar.', lic_ouve: 'Quase! Escuta de novo.', lic_acertou: 'Você acertou!', lic_olha: 'Olha só o que aconteceu!', lic_boia: 'Ele boia!', lic_afunda: 'Ele afunda!', lic_ganhou: 'Você ganhou moedas!', lic_figurinha: 'Você ganhou moedas e uma figurinha nova!', album_abre: 'Este é o seu álbum! Escolhe uma lição para brincar.',
    // moedas
    moeda_falta: 'Ainda faltam moedas. Faz mais uma missão que você consegue!', moeda_comprou: 'Agora é seu! Ficou lindo!', moeda_experimenta: 'Pode experimentar! Para levar, precisa de moedas.', moeda_depois: 'Esta é especial! Você vai poder comprar com as moedas das missões.', carro_comprou: 'Parabéns! O carro é seu! Agora você pode passear pela cidade.', carro_trocou: 'Ficou linda essa cor!',
    // fase 1: a casa
    prefeito_chegada: 'Oi, {nome}! Bem-vinda à {cidade}!',
    prefeito_casa: 'Qual casa vai ser a sua?',
    prefeito_moedas: 'A casa custa três moedas. Põe as moedas na caixa!',
    prefeito_chave: 'A casa é sua! Olha a chave.',
    // fase 2: o nome
    prefeito_placa: 'Falta o seu nome na porta. Vamos montar?',
    prefeito_placa_ok: '{nome}! Agora todo mundo sabe quem mora aqui.',
    guia_escreve: 'Agora escreve com o dedo. Segue o vaga-lume!',
    // fase 3: o cachorro
    guia_porta: 'Toc, toc! Tem alguém na porta.',
    prefeito_cachorro: 'É um cachorrinho! Coitado, ele está todo sujo.',
    guia_ossos: 'Ele está com fome! Põe os ossinhos na tigela.',
    guia_quer: 'Ele quer...',
    guia_pronto: 'Quando terminar, aperta a patinha.',
    guia_demais: 'Opa, tem osso demais. Vamos tirar um?',
    guia_falta: 'Ainda falta! Vamos contar juntos.',
    guia_cachorro_ok: 'Ele adorou! Agora ele mora com você.',
    // fase 4: a padaria
    fuba_oi: 'Oi, meu bem! O pão acabou de sair do forno.', fuba_pedido: 'Chegou um freguês! Ele quer...', fuba_outro: 'Chegou mais gente! Agora são...', fuba_toca: 'Toca nos pães e nos bolinhos para pôr na cesta.', fuba_tem: 'Olha quantos pães já tem na cesta.', fuba_leva: 'O freguês vai levar...', fuba_sobrou: 'E agora, quantos sobraram?', fuba_quantos: 'Quanto dá tudo junto?', fuba_ok: 'Isso mesmo!', fuba_conta: 'Vamos contar juntas?', fuba_demais: 'Opa, tem demais! Toca na cesta para tirar.', fuba_obrigada: 'Obrigada, minha ajudante!', fuba_bolo: 'Vamos fazer um bolo? Põe no prato o ovo, o leite e a massa!', fuba_bolo_ok: 'Que bolo lindo! Ficou uma delícia!',
    // fase 5: o bebê
    guia_quartinho: 'Vai chegar um bebê! Vamos arrumar o quartinho?',
    prefeito_bebe: 'Olha quem chegou!',
    guia_mamar: 'Ele quer mamar. Dá a mamadeira?',
    guia_berco: 'Ele ficou com soninho. Põe ele no berço?',
    guia_carneiros: 'Vamos contar carneirinhos? Aperta um de cada vez!',
    guia_dormiu: 'Shhh... o bebê dormiu.',
    // a festa
    prefeito_festa: 'Hoje tem festa! Escreve o seu nome no céu com as lanternas.',
    prefeito_festa_ok: 'A cidade inteira acendeu! Obrigado, {nome}!',
    // noite e manhã
    prefeito_noite: 'A cidade está ficando com sono. Vamos para a cama?',
    prefeito_boa_noite: 'Boa noite, {nome}. A cidade espera você amanhã.',
    prefeito_bom_dia: 'Bom dia, {nome}! Está tudo do jeito que você deixou.',
    // guarda-roupa
    cat_pronta: 'Roupas prontas', cat_k: 'Cabelo', cat_h: 'Cabeça', cat_e: 'Olhos', cat_q: 'Maquiagem', cat_o: 'Óculos', cat_c: 'Blusa', cat_b: 'Saia e calça', cat_s: 'Sapato', cat_x: 'Asas e capa', cat_l: 'Luvas', cat_p: 'Presilhas',
    roupa_tira: 'Tirei!', roupa_sorte: 'Surpresa!', roupa_linda: 'Que linda!', roupa_amei: 'Ficou demais!',
    // celular
    cel_abre: 'Suas bonecas! Quem você quer ser agora?', cel_nova: 'Vamos criar uma boneca nova!', cel_apaga: 'Quer mesmo apagar esta boneca?', cel_apagou: 'Tchau, tchau!',
    // moradores da cidade (cada um fala com a sua voz)
    mor_bone_1: 'Oi! Eu sou o Léo. Vamos brincar?', mor_bone_2: 'Que cheirinho bom de pão!',
    mor_trancas_1: 'Oi! Eu sou a Nina. Adorei a sua roupa!', mor_trancas_2: 'Eu quero um bolinho!',
    mor_ruiva_1: 'Oi! Eu sou a Bia. Você viu o cachorrinho?', mor_ruiva_2: 'Hoje eu vou contar os pães!',
    mor_caio_1: 'Oi! Eu sou o Caio. Que dia bonito!', mor_caio_2: 'Pão quentinho é o meu preferido!',
    mor_mae_1: 'Olá, querida! Bom passeio!', mor_mae_2: 'Quatro pãezinhos, por favor!',
    mor_pai_1: 'Oi! Vou comprar pão quentinho.', mor_pai_2: 'Bom dia! Que delícia de padaria!',
    mor_vovo_1: 'Olá, menina! Que bom ver você.', mor_vovo_2: 'O pão daqui é o melhor da cidade.',
    mor_vovoh_1: 'Oi, meu amor! Como você cresceu!', mor_vovoh_2: 'Vou levar um bolinho para o neto.',
    mor_carteiro_1: 'Bom dia! Hoje tem carta para todo mundo.', mor_carteiro_2: 'Só um cafezinho e já volto para as cartas.',
    mor_florista_1: 'Oi! Quer uma flor? Pode pegar!', mor_florista_2: 'Trouxe flores para a padaria.',
    mor_pipoca_1: 'Olha a pipoca quentinha!', mor_pipoca_2: 'Pipoca e pão, que combinação!',
    mor_medica_1: 'Oi! Já lavou as mãozinhas hoje?', mor_medica_2: 'Um pãozinho para a doutora, por favor!',
    // elogios (ela ouve um por vez)
    muito_bem_1: 'Muito bem!', muito_bem_2: 'Você conseguiu!', muito_bem_3: 'Que legal!',
    quase_1: 'Quase! Tenta de novo.', quase_2: 'Esse não é daí. Procura outro lugar!',
    // números
    num_0: 'zero', num_11: 'onze', num_12: 'doze', num_13: 'treze', num_14: 'catorze', num_15: 'quinze', num_16: 'dezesseis', num_17: 'dezessete', num_18: 'dezoito', num_19: 'dezenove', num_20: 'vinte',
    num_1: 'um', num_2: 'dois', num_3: 'três', num_4: 'quatro', num_5: 'cinco',
    num_6: 'seis', num_7: 'sete', num_8: 'oito', num_9: 'nove', num_10: 'dez',
    ossos_1: 'um ossinho!', ossos_2: 'dois ossinhos!', ossos_3: 'três ossinhos!', ossos_4: 'quatro ossinhos!', ossos_5: 'cinco ossinhos!'
  }
};
