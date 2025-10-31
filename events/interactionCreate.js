const { MessageFlags, ActionRowBuilder, StringSelectMenuBuilder, ModalBuilder, TextInputBuilder, TextInputStyle, ChannelType, PermissionFlagsBits, EmbedBuilder } = require("discord.js");
const config = require("../config.json");
const handleTicketClose = require("../utils/handleTicketClose");

module.exports = {
    name: "interactionCreate",
    async execute(client, interaction) {

        // Slash commands
        if (interaction.isChatInputCommand()) {
            const command = client.commands.get(interaction.commandName);
            if (!command) return;
            try { await command.execute(interaction); } 
            catch (err) { console.error(err); interaction.reply({ content: "❌ Błąd!", flags: MessageFlags.Ephemeral }); }
        }

        // Ticket select menu
        if (interaction.isStringSelectMenu() && interaction.customId === "ticket_select") {
            const selected = interaction.values[0];
            const cat = config.categories[selected];
            if (!cat) return interaction.reply({ content: "❌ Nie znaleziono kategorii!", flags: MessageFlags.Ephemeral });

            const existing = interaction.guild.channels.cache.find(c => c.name.startsWith(`ticket-${interaction.user.id}`));
            if (existing) return interaction.reply({ content: `❌ Masz już ticket: ${existing}`, flags: MessageFlags.Ephemeral });

            const channel = await interaction.guild.channels.create({
                name: `ticket-${interaction.user.username}-${interaction.user.id}`,
                type: ChannelType.GuildText,
                parent: cat.categoryId,
                permissionOverwrites: [
                    { id: interaction.guild.id, deny: [PermissionFlagsBits.ViewChannel] },
                    { id: interaction.user.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages] },
                    { id: cat.supportRole, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages] }
                ]
            });

            const closeMenu = new StringSelectMenuBuilder()
                .setCustomId("ticket_close_select")
                .setPlaceholder("Zamknij ticket...")
                .addOptions([
                    { label: "🔒 Zamknij", value: "close" },
                    { label: "📝 Zamknij z powodem", value: "close_reason" }
                ]);

            const row = new ActionRowBuilder().addComponents(closeMenu);

            const embed = new EmbedBuilder()
                .setTitle(cat.embed.title)
                .setDescription(cat.embed.description)
                .setColor(cat.embed.color);

            await channel.send({ content: `<@${interaction.user.id}> | <@&${cat.supportRole}>`, embeds: [embed], components: [row] });

            try {
                const panelMsg = await interaction.message.fetch();
                const resetMenu = ActionRowBuilder.from(panelMsg.components[0]);
                resetMenu.components[0].setPlaceholder("❌ Nie wybrał*ś żadnej kategorii!");
                await interaction.update({ components: [resetMenu] });
            } catch (e) { console.warn("Nie udało się zrestartować menu:", e); }

            return interaction.followUp({ content: `Ticket został pomyślnie utworzony -> ${channel}`, flags: MessageFlags.Ephemeral });
        }

        // Ticket close menu
        if (interaction.isStringSelectMenu() && interaction.customId === "ticket_close_select") {
            if (interaction.values[0] === "close") await handleTicketClose(interaction, "Brak podanego powodu");
            if (interaction.values[0] === "close_reason") {
                const modal = new ModalBuilder()
                    .setCustomId("close_ticket_modal")
                    .setTitle("Zamknięcie ticketu z powodem");

                const reasonInput = new TextInputBuilder()
                    .setCustomId("reason")
                    .setLabel("Podaj powód zamknięcia!")
                    .setStyle(TextInputStyle.Paragraph)
                    .setRequired(true);

                modal.addComponents(new ActionRowBuilder().addComponents(reasonInput));
                await interaction.showModal(modal);
            }
        }

        // Modal submit
        if (interaction.isModalSubmit() && interaction.customId === "close_ticket_modal") {
            const reason = interaction.fields.getTextInputValue("reason");
            await handleTicketClose(interaction, reason);
        }
    }
};
