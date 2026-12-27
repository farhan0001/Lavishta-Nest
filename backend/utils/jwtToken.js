// Cookie attributes shared by login and logout (a cookie is only cleared
// when the clearing Set-Cookie uses the same attributes).
//
// In production the frontend (e.g. *.netlify.app) and backend
// (*.onrender.com) are different sites. Browsers only store and send a
// cookie across sites when it is SameSite=None and Secure, so those are
// set whenever the frontend is served over HTTPS. Local development
// (http://localhost) keeps the browser defaults.
const authCookieOptions = () => {
    const crossSite = (process.env.FRONTEND_URL || "").startsWith("https://");
    return {
        httpOnly: true,
        ...(crossSite && { sameSite: "none", secure: true })
    };
}
exports.authCookieOptions = authCookieOptions;

//Create Token and Save in Cookie
exports.sendToken = (user, statusCode, res) => {
    const token = user.getJWTToken();

    //options for cookie
    const options = {
        ...authCookieOptions(),
        expires: new Date(
            Date.now() + process.env.COOKIE_EXPIRE * 24*60*60*1000
        )
    }

    res.status(statusCode).cookie('token', token, options).json({
        success: true,
        user,
        token
    })
}
