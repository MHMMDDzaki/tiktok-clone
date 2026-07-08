module.exports = {
    index: (req, res) => {
        // Signed-in users skip the marketing landing and go straight to the feed
        if (req.session.user) return res.redirect('/posts');
        res.render('beranda/index');
    }
};