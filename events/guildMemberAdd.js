const { EmbedBuilder } = require("discord.js");

const WELCOME_CHANNEL_ID = "1422257945181163591"; 
const WELCOME_IMAGE = "https://cdn.discordapp.com/attachments/1425900506810679347/1428380081302011997/kewrrin_cord_welcome.png";

module.exports = {
    name: "guildMemberAdd",
    async execute(client, member) {
        const channel = member.guild.channels.cache.get(WELCOME_CHANNEL_ID);
        if (!channel) return;

        const embed = new EmbedBuilder()
            .setDescription(
                `#  Cześć ${member.user.username}!\n\n` + 
                `>  Baw się dobrze na serwerze.\n` + 
                `>  Jesteś już ${member.guild.memberCount} członkiem.\n\n` + 
                `-# :warning: Przestrzegaj naszego Regulaminu i nie łam go!`
            )
            .setImage(WELCOME_IMAGE)
            .setColor("#63000C");

        await channel.send({ embeds: [embed] });
    }
};
