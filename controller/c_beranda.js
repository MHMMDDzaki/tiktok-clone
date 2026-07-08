const BASE = process.env.BASE_PATH || '';

module.exports = {
    index: (req, res) => {
        // Signed-in users skip the marketing landing and go straight to the feed
        if (req.session.user) return res.redirect(BASE + '/posts');
        res.render('beranda/index');
    }
};