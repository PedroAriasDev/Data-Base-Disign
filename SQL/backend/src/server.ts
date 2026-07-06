import express from 'express';
import cors from 'cors';
import { env } from './config/env';
import router from './routes';
import { manejarErrores } from './middleware/errorHandler.middleware';

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api', router);

app.use(manejarErrores);

// Express corre sobre http.Server de Node, que a su vez abre un socket TCP
// en el puerto indicado. Toda la comunicacion cliente-servidor (REST/JSON)
// viaja como texto HTTP sobre esa conexion TCP subyacente.
app.listen(env.port, () => {
  console.log(`Servidor de la Biblioteca escuchando en el puerto ${env.port} (HTTP sobre TCP).`);
});
