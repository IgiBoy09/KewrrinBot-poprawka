const { REST, Routes } = require("discord.js");

module.exports = {
    name: "ready",
    once: true,
    async execute(client) {
        console.log(`Bot zalogowany: ${client.user.tag}`);

        const rest = new REST({ version: "10" }).setToken(process.env.TOKEN);
        try {
            await rest.put(
                Routes.applicationGuildCommands(process.env.CLIENT_ID, process.env.GUILD_ID),
                { body: [...client.commands.values()].map(c => c.data.toJSON()) }
            );
            console.log("Komendy zarejestrowane poprawnie");
        } catch (err) {
            console.error("❌ Błąd przy rejestracji komend:", err);
        }
    }
};
