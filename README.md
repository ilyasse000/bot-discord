# بوت مودريشن ديسكورد

بوت Discord بسيط مكتوب بـ Node.js ويستخدم `discord.js` v14.

## أوامر الأعضاء

- `/userinfo user:<member>` لعرض معلومات مستخدم، أو معلومات نفسك عند تركه فارغًا.
- `/avatar user:<member>` لعرض صورة مستخدم، أو صورتك عند تركه فارغًا.
- `/serverinfo` لعرض معلومات السيرفر.

## أوامر الإدارة

- `/ban user:<member> reason:<reason>` لحظر عضو.
- `/kick user:<member> reason:<reason>` لطرد عضو.
- `/timeout user:<member> duration:<minutes> reason:<reason>` لإيقاف عضو مؤقتًا من دقيقة إلى 28 يومًا.
- `/purge amount:<2-100>` لحذف الرسائل الحديثة من القناة الحالية.
- `/slowmode seconds:<0-21600> reason:<reason>` لتعيين Slowmode، و`0` لإيقافه.
- `/nickname user:<member> nickname:<nickname> reason:<reason>` لتغيير اللقب، أو تركه فارغًا لإزالته.
- `/role user:<member> role:<role> action:<add|remove> reason:<reason>` لإضافة دور أو إزالته.

## المتطلبات

- Node.js 18.17 أو أحدث.
- تطبيق بوت من [Discord Developer Portal](https://discord.com/developers/applications).

## الإعداد

1. ثبّت Dependencies:

   ```bash
   npm install
   ```

2. انسخ `.env.example` إلى `.env` وأضف `DISCORD_TOKEN` و`CLIENT_ID`.
3. أضف `GUILD_ID` في `.env` لتسجيل الأوامر في سيرفر واحد أثناء التطوير. إذا تركته فارغًا فستُسجّل الأوامر عالميًا.
4. سجّل أوامر Slash:

   ```bash
   npm run deploy
   ```

5. شغّل البوت:

   ```bash
   npm start
   ```

## دعوة البوت والصلاحيات

عند دعوة البوت استخدم نطاقَي `bot` و`applications.commands` والصلاحيات:

- Ban Members
- Kick Members
- Moderate Members
- Manage Messages
- Manage Channels
- Manage Nicknames
- Manage Roles
- Send Messages
- Read Message History
- View Channels

يجب أن يكون دور البوت أعلى من أدوار الأعضاء الذين سيديرهم. الكود لا يستخدم privileged intents، لذلك لا حاجة لتفعيل Server Members Intent أو Message Content Intent.

## الاختبارات

```bash
npm test
```
