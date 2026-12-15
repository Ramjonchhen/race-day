export const cookieName = "access-token";
export const tokenLifeSeconds = 24 * 60 * 60; // 1 day: the only place to change it

// jwt.sign:   expiresIn: tokenLifeSeconds       (jsonwebtoken counts seconds)
// res.cookie: maxAge: tokenLifeSeconds * 1000   (Express counts milliseconds)
