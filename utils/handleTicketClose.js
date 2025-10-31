const fs = require("fs");
const path = require("path");
const { EmbedBuilder, MessageFlags } = require("discord.js");
const config = require("../config.json");

module.exports = async function handleTicketClose(interaction, reason) {
    try {
        await interaction.deferReply({ flags: MessageFlags.Ephemeral });

        const ticketOwnerId = interaction.channel.name.split("-").pop();
        const ticketOwner = await interaction.guild.members.fetch(ticketOwnerId).catch(() => null);
        const transcriptChannel = interaction.guild.channels.cache.get(config.transcriptChannel);

        const messages = await interaction.channel.messages.fetch({ limit: 100 });
        const sorted = messages.sort((a, b) => a.createdTimestamp - b.createdTimestamp);
        const transcript = sorted.map(m => `[${new Date(m.createdTimestamp).toLocaleString()}] ${m.author.tag}: ${m.content || "[brak treści]"}`).join("\n");

        const filePath = path.join(__dirname, `${interaction.channel.name}.txt`);
        fs.writeFileSync(filePath, transcript, "utf8");

        const embed = new EmbedBuilder()
            .setTitle("``Ticket został zamknięty``")
            .setDescription(`Zamknięty przez: <@${interaction.user.id}>`)
            .addFields(
                { name: "Powód:", value: reason },
                { name: "Kanał:", value: interaction.channel.name },
                { name: "Utworzony przez:", value: `<@${ticketOwner?.id || "Nieznany"}>` }
            )
            .setColor("Red")
            .setTimestamp();

        if (transcriptChannel) {
            await transcriptChannel.send({ embeds: [embed], files: [filePath] });
        }

        if (ticketOwner) {
            const dmEmbed = new EmbedBuilder()
                .setTitle("``Twój ticket został zamknięty!``")
                .setDescription(`Zamknięty przez -> <@${interaction.user.id}>`)
                .addFields({ name: "Powód zamknięcia:", value: reason })
                .setColor("Red");

            try { await ticketOwner.send({ embeds: [dmEmbed], files: [filePath] }); } catch {}
        }

        await interaction.editReply({ content: "Ticket został pomyślnie zamknięty." });

        setTimeout(() => {
            fs.unlinkSync(filePath);
            if (interaction.channel.deletable) interaction.channel.delete().catch(() => null);
        }, 4000);
    } catch (err) {
        console.error("❌ Błąd przy zamykaniu ticketa:", err);
        try { await interaction.followUp({ content: "❌ Coś poszło nie tak przy zamknięciu ticketa!", flags: MessageFlags.Ephemeral }); } catch {}
    }
};
