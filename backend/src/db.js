const mongoose = require('mongoose');

const conectarBanco = async () => {
    try {
        // Mantemos a sua string certinha
        await mongoose.connect('mongodb://lucds2ls:Fiona2018@ac-xfhi1sj-shard-00-00.leomtxh.mongodb.net:27017,ac-xfhi1sj-shard-00-01.leomtxh.mongodb.net:27017,ac-xfhi1sj-shard-00-02.leomtxh.mongodb.net:27017/?ssl=true&replicaSet=atlas-14n8lm-shard-0&authSource=admin&appName=Cluster0', {
            // 🚀 ESTA LINHA DIZ AO MONGOOSE PARA USAR O IP PADRÃO DO WINDOWS:
            
            family: 4 
        });
        
        console.log('✅ Conexão com o MongoDB Atlas realizada com sucesso!');
    } catch (erro) {
        console.error('❌ Erro ao conectar ao banco de dados:', erro.message);
        process.exit(1);
    }
};

module.exports = conectarBanco;