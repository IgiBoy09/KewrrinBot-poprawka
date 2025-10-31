const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, StringSelectMenuBuilder, PermissionFlagsBits, MessageFlags } = require("discord.js");
const config = require("../config.json");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("panel-send")
        .setDescription("Wysyla panel ticketów.")
        .addChannelOption(option =>
            option.setName("channel")
                .setDescription("Kanał do wysłania panelu")
                .setRequired(true)
        ),

    async execute(interaction) {
        if (!interaction.member.permissions.has(PermissionFlagsBits.Administrator))
            return interaction.reply({
                content: "❌ Nie masz uprawnień!",
                flags: MessageFlags.Ephemeral
            });

        const channel = interaction.options.getChannel("channel");

        const embed = new EmbedBuilder()
            .setTitle("``🎫 System Ticketów × Kewrrin CORD``")
            .setDescription("> Wybierz kategorię, aby otworzyć ticketa!\n> Na tickecie **stosuj** się do zasad regulaminu!\n> **Pamiętaj**, administracja ma 24h na odpowiedź!")
            .setColor("#d62222")
            .setImage("https://cdn.discordapp.com/attachments/1422257945181163591/1427284049243930765/image.png");

        const menu = new StringSelectMenuBuilder()
            .setCustomId("ticket_select")
            .setPlaceholder("❌ Nie wybrał*ś żadnej kategorii!")
            .addOptions(Object.entries(config.categories).map(([key, value]) => ({
                label: value.name,
                description: value.description,
                value: key,
                emoji: value.emoji || undefined
            })));

        const row = new ActionRowBuilder().addComponents(menu);

        await channel.send({ embeds: [embed], components: [row] });
        await interaction.reply({
            content: `Panel zostal pomyślnie wysłany na -> ${channel}`,
            flags: MessageFlags.Ephemeral
        });
    }
};
