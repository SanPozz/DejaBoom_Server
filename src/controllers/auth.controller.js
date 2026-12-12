import { regexEmail } from '../utils/regexEmail.util.js';

import UsersRepository from '../repositories/users.repository.js';

const MAX_NICKNAME_ATTEMPTS = 5;

// Para cuentas de Google: si el nombre ya está en uso se le agrega un número al final
// (ej. "Santiago Pozzolo" -> "Santiago Pozzolo4821") hasta encontrar uno libre.
const generateUniqueNickname = async (userRepository, base) => {
    if (!(await userRepository.findByUsername(base))) return base;

    for (let i = 0; i < MAX_NICKNAME_ATTEMPTS; i++) {
        const candidate = `${base}${Math.floor(1000 + Math.random() * 9000)}`;
        if (!(await userRepository.findByUsername(candidate))) return candidate;
    }

    return `${base}${Date.now()}`;
};

class AuthController {

    static async register(req, res) {
        const { uid: firebaseUID, email, name, firebase } = req.firebaseUser;
        const isGoogle = firebase?.sign_in_provider === 'google.com';

        // Con email el nombre lo elige el usuario. Con Google, si no viene, se usa el del
        // perfil de Google o, si no tiene, la parte del email antes del @
        const bodyUsername = typeof req.body.username === 'string' ? req.body.username.trim() : '';
        const username = bodyUsername || (isGoogle ? (name?.trim() || email?.split('@')[0]) : '');

        if (!username) {
            return res.status(400).json({ error: 'El nombre de usuario es requerido' });
        }

        if (!email || !regexEmail(email)) {
            return res.status(400).json({ error: 'El correo electrónico no es válido' });
        }

        try {

            const userRepository = new UsersRepository();

            if (await userRepository.findByFirebaseUID(firebaseUID)) {
                return res.status(409).json({ error: 'Esta cuenta ya está registrada' });
            }

            let nickname = username;

            if (isGoogle) {
                nickname = await generateUniqueNickname(userRepository, username);
            } else if (await userRepository.findByUsername(username)) {
                return res.status(409).json({ error: 'Ese nombre de usuario ya está en uso' });
            }

            const newUser = await userRepository.save({
                nickname,
                firebaseUID,
                email,
            });

            return res.status(200).json(newUser);

        } catch (error) {
            console.error('Error al registrar el usuario:', error);

            if (error.code === 'P2002') {
                return res.status(409).json({ error: 'Ya existe un usuario con ese correo o nombre de usuario' });
            }

            return res.status(500).json({ error: 'Error al registrar el usuario' });
        }

    }

    static async getCurrentUser(req, res) {
        const firebaseUser = req.firebaseUser;

        try {
            const userRepository = new UsersRepository();
            const user = await userRepository.findByFirebaseUID(firebaseUser.uid);

            if (!user) {
                return res.status(404).json({ error: 'Usuario no encontrado' });
            }

            return res.status(200).json({
                id: user.id,
                nickname: user.nickname,
                email: user.email,
                role: user.role,
                authenticated: true
            });
        } catch (error) {
            return res.status(401).json({ error: 'Sesión inválida o expirada' });
        }
    }

}

export default AuthController;
