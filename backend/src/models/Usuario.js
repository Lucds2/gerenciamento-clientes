const mongoose = require("mongoose");

const UsuarioSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true, // Não permite dois usuários com o mesmo nome
    trim: true
  },
  password: {
    type: String,
    required: true
  }
}, { timestamps: true });

module.exports = mongoose.model("Usuario", UsuarioSchema);

