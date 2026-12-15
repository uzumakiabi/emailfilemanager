import type { ReactNode } from 'react'
import { CONTACT_EMAIL, type LegalLocale } from './locales'

export type LegalSectionContent = { title: string; body: ReactNode }

export type LegalDocContent = {
  title: string
  description: string
  updated: string
  sections: LegalSectionContent[]
}

const mail = <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>

export const privacyContent: Record<LegalLocale, LegalDocContent> = {
  en: {
    title: 'Privacy Policy',
    description:
      'This policy explains what data Prati Plati collects, why we collect it, how long we keep it and the choices you have.',
    updated: 'December 15, 2026',
    sections: [
      {
        title: '1. Who we are',
        body: (
          <>
            <p>
              Prati Plati (&ldquo;the Service&rdquo;, &ldquo;we&rdquo;, &ldquo;us&rdquo;) is a web
              application that sends files as email attachments through your own Gmail or Microsoft
              mailbox and saves the replies back to your computer. The Service is operated by an
              independent developer, Antonio Atanasov, and is available at{' '}
              <a href="https://emailfilemanager-web-production.up.railway.app">
                emailfilemanager-web-production.up.railway.app
              </a>
              .
            </p>
            <p>For any privacy question or request, contact {mail}.</p>
          </>
        ),
      },
      {
        title: '2. Information we collect',
        body: (
          <>
            <p>We collect only what the Service needs to work:</p>
            <ul>
              <li>
                <strong>Account data</strong> — your email address, an optional display name and your
                password. Passwords are stored only as a one-way bcrypt hash; we never store or see
                your plain password.
              </li>
              <li>
                <strong>Connected mailbox data</strong> — when you connect Google or Microsoft, we
                store the OAuth access token, refresh token, token expiry, the connected mailbox
                address and the scopes you granted. We never receive or store your mailbox password.
              </li>
              <li>
                <strong>Files you send</strong> — files are uploaded from your browser, attached to
                an outgoing message and handed to your mail provider. They are processed in memory
                for the duration of the request and are not kept on our servers afterwards.
              </li>
              <li>
                <strong>Settings</strong> — the recipient address, source and destination folder
                names, send delay and daily send cap you configure.
              </li>
              <li>
                <strong>Activity log</strong> — the action type, file name, recipient or sender,
                status, a short message and a timestamp, so you can review what the Service did.
              </li>
              <li>
                <strong>Technical data</strong> — a session cookie that keeps you signed in, plus
                standard server logs (IP address, user agent, timestamps) retained by our hosting
                provider for security and troubleshooting.
              </li>
            </ul>
          </>
        ),
      },
      {
        title: '3. How we use your information',
        body: (
          <>
            <ul>
              <li>To create and secure your account and keep you signed in.</li>
              <li>To send the files you select to the recipient you configured, using your mailbox.</li>
              <li>To check for and download replies from that recipient.</li>
              <li>To show your activity history and apply the send delay and daily cap you set.</li>
              <li>To detect abuse, prevent spam and keep the Service reliable.</li>
              <li>To answer your support requests.</li>
            </ul>
            <p>
              We do not use your data for advertising, we do not sell it, and we do not use it to
              train machine-learning models.
            </p>
          </>
        ),
      },
      {
        title: '4. Legal bases (GDPR)',
        body: (
          <p>
            Where the GDPR applies, we rely on: <strong>performance of a contract</strong> to provide
            the Service you signed up for; <strong>legitimate interests</strong> in securing the
            Service and preventing abuse; and <strong>your consent</strong> for connecting a mailbox,
            which you give through the Google or Microsoft consent screen and can withdraw at any
            time by disconnecting the account.
          </p>
        ),
      },
      {
        title: '5. Google and Microsoft user data',
        body: (
          <>
            <p>
              Prati Plati requests access to Gmail or Microsoft Graph only to send messages with
              attachments and to read replies from the recipient you configured. Our use of
              information received from Google APIs adheres to the{' '}
              <a
                href="https://developers.google.com/terms/api-services-user-data-policy"
                target="_blank"
                rel="noreferrer"
              >
                Google API Services User Data Policy
              </a>
              , including its Limited Use requirements.
            </p>
            <ul>
              <li>Mailbox data is used only to provide the sending and reply-collection features.</li>
              <li>It is not sold, rented or shared with advertisers or data brokers.</li>
              <li>It is not used for advertising, profiling or model training.</li>
              <li>
                No human reads your messages, except where you ask us to for support, or where it is
                strictly necessary for security, abuse investigation or to comply with the law.
              </li>
              <li>
                You can revoke access at any time from the Service (disconnect) or from your{' '}
                <a href="https://myaccount.google.com/permissions" target="_blank" rel="noreferrer">
                  Google
                </a>{' '}
                or{' '}
                <a href="https://account.live.com/consent/Manage" target="_blank" rel="noreferrer">
                  Microsoft
                </a>{' '}
                account settings.
              </li>
            </ul>
          </>
        ),
      },
      {
        title: '6. Sharing and processors',
        body: (
          <>
            <p>We do not sell your personal data. We share it only with:</p>
            <ul>
              <li>
                <strong>Google LLC and Microsoft Corporation</strong> — as your chosen mail provider,
                when the Service sends or reads messages on your behalf.
              </li>
              <li>
                <strong>Hosting and database providers</strong> — Railway (application hosting and
                managed PostgreSQL in the EU) processes account records, tokens and activity logs on
                our instructions.
              </li>
              <li>
                <strong>Authorities</strong> — where we are legally required to disclose, or where it
                is necessary to protect our rights or users&rsquo; safety.
              </li>
            </ul>
          </>
        ),
      },
      {
        title: '7. Retention',
        body: (
          <ul>
            <li>Account data is kept while your account exists.</li>
            <li>
              OAuth tokens are kept until you disconnect the mailbox or delete your account, and are
              replaced when you reconnect.
            </li>
            <li>Activity log entries are kept until you delete your account.</li>
            <li>
              Deleting your account removes your user record together with its settings, connected
              accounts and activity logs.
            </li>
            <li>Hosting logs are retained for a short period by the provider for security purposes.</li>
          </ul>
        ),
      },
      {
        title: '8. Security',
        body: (
          <p>
            Traffic is encrypted in transit with HTTPS. Passwords are hashed with bcrypt. OAuth tokens
            are stored server-side and never exposed to the browser. Access to production data is
            limited to the operator. No system is perfectly secure, so please use a unique password
            and tell us promptly if you suspect unauthorised access.
          </p>
        ),
      },
      {
        title: '9. Your rights',
        body: (
          <>
            <p>
              Subject to applicable law, you may request access to your data, correction of
              inaccurate data, erasure, restriction of or objection to processing, and a portable
              copy of your data. You may also withdraw consent for a connected mailbox at any time.
              Write to {mail} and we will respond within 30 days.
            </p>
            <p>
              If you are in North Macedonia you may lodge a complaint with the Agency for Personal
              Data Protection; if you are in the EU/EEA you may complain to your national supervisory
              authority.
            </p>
          </>
        ),
      },
      {
        title: '10. Cookies',
        body: (
          <p>
            We use one essential cookie to keep you signed in (a NextAuth session cookie). We do not
            use advertising cookies, third-party trackers or analytics cookies. Blocking the session
            cookie prevents sign-in.
          </p>
        ),
      },
      {
        title: '11. International transfers',
        body: (
          <p>
            Our application and database are hosted in the European Union. Google and Microsoft may
            process data outside the EEA under their own safeguards, such as the EU Standard
            Contractual Clauses.
          </p>
        ),
      },
      {
        title: '12. Children',
        body: (
          <p>
            The Service is not intended for anyone under 16 and we do not knowingly collect data from
            children. If you believe a child has created an account, contact us and we will delete it.
          </p>
        ),
      },
      {
        title: '13. Changes to this policy',
        body: (
          <p>
            We may update this policy as the Service changes. The &ldquo;Last updated&rdquo; date
            above always shows the current version, and material changes will be announced in the
            app.
          </p>
        ),
      },
      {
        title: '14. Contact',
        body: (
          <p>
            Email {mail} for any privacy request or question about this policy.
          </p>
        ),
      },
    ],
  },

  mk: {
    title: 'Политика за приватност',
    description:
      'Оваа политика објаснува кои податоци ги собира Prati Plati, зошто ги собираме, колку долго ги чуваме и кои се вашите избори.',
    updated: '15 декември 2026',
    sections: [
      {
        title: '1. Кои сме ние',
        body: (
          <>
            <p>
              Prati Plati („Услугата“, „ние“) е веб-апликација која испраќа датотеки како прилози
              кон е-пошта преку вашата сопствена Gmail или Microsoft поштенска сандаче и ги зачувува
              одговорите назад на вашиот компјутер. Услугата ја води независен развивач, Антонио
              Атанасов, и е достапна на{' '}
              <a href="https://emailfilemanager-web-production.up.railway.app">
                emailfilemanager-web-production.up.railway.app
              </a>
              .
            </p>
            <p>За секое прашање или барање за приватност, контактирајте {mail}.</p>
          </>
        ),
      },
      {
        title: '2. Кои информации ги собираме',
        body: (
          <>
            <p>Собираме само она што е потребно за Услугата да работи:</p>
            <ul>
              <li>
                <strong>Податоци за сметката</strong> — вашата адреса за е-пошта, опционално име за
                приказ и вашата лозинка. Лозинките се чуваат само како еднонасочен bcrypt хеш; никогаш
                не ја чуваме ниту ја гледаме вашата лозинка во чиста форма.
              </li>
              <li>
                <strong>Податоци за поврзаното сандаче</strong> — кога ќе поврзете Google или
                Microsoft, ги чуваме OAuth пристапниот токен, refresh токенот, рокот на важност,
                адресата на поврзаното сандаче и дозволите што ги дадовте. Никогаш не ја добиваме
                ниту ја чуваме лозинката на вашето сандаче.
              </li>
              <li>
                <strong>Датотеки што ги испраќате</strong> — датотеките се прикачуваат од вашиот
                прелистувач, се приложуваат кон порака и се предаваат на вашиот давател на пошта. Тие
                се обработуваат во меморија за времетраењето на барањето и не се чуваат на нашите
                сервери потоа.
              </li>
              <li>
                <strong>Поставки</strong> — адресата на примачот, имињата на изворната и одредишната
                папка, одложувањето меѓу испраќања и дневниот лимит што ги поставувате.
              </li>
              <li>
                <strong>Дневник на активност</strong> — типот на дејство, името на датотеката,
                примачот или испраќачот, статусот, кратка порака и временска ознака, за да можете да
                проверите што направила Услугата.
              </li>
              <li>
                <strong>Технички податоци</strong> — колаче за сесија што ве држи најавени, плус
                стандардни серверски записи (IP адреса, кориснички агент, временски ознаки) што ги
                чува нашиот давател на хостинг за безбедност и дијагностика.
              </li>
            </ul>
          </>
        ),
      },
      {
        title: '3. Како ги користиме вашите информации',
        body: (
          <>
            <ul>
              <li>За да ја создадеме и заштитиме вашата сметка и да ве држиме најавени.</li>
              <li>За да ги испратиме избраните датотеки до примачот што го поставивте, преку вашето сандаче.</li>
              <li>За да проверуваме и преземаме одговори од тој примач.</li>
              <li>За да ја прикажеме историјата на активност и да ги примениме одложувањето и дневниот лимит.</li>
              <li>За да откриеме злоупотреба, да спречиме спам и да ја одржиме Услугата стабилна.</li>
              <li>За да одговориме на вашите барања за поддршка.</li>
            </ul>
            <p>
              Не ги користиме вашите податоци за рекламирање, не ги продаваме и не ги користиме за
              тренирање на модели на машинско учење.
            </p>
          </>
        ),
      },
      {
        title: '4. Правни основи (GDPR)',
        body: (
          <p>
            Онаму каде што се применува GDPR, се потпираме на: <strong>извршување на договор</strong>{' '}
            за да ја обезбедиме Услугата за која се регистриравте; <strong>легитимни интереси</strong>{' '}
            за обезбедување на Услугата и спречување злоупотреба; и <strong>ваша согласност</strong>{' '}
            за поврзување на сандаче, која ја давате преку екранот за согласност на Google или
            Microsoft и можете да ја повлечете во секое време со исклучување на сметката.
          </p>
        ),
      },
      {
        title: '5. Податоци на корисници на Google и Microsoft',
        body: (
          <>
            <p>
              Prati Plati бара пристап до Gmail или Microsoft Graph само за да испраќа пораки со
              прилози и да чита одговори од примачот што го поставивте. Нашето користење на
              информации добиени од Google API е во согласност со{' '}
              <a
                href="https://developers.google.com/terms/api-services-user-data-policy"
                target="_blank"
                rel="noreferrer"
              >
                Политиката за кориснички податоци на Google API Services
              </a>
              , вклучително и нејзините барања за ограничена употреба.
            </p>
            <ul>
              <li>Податоците од сандачето се користат само за функциите за испраќање и собирање одговори.</li>
              <li>Не се продаваат, изнајмуваат ниту споделуваат со рекламери или брокери на податоци.</li>
              <li>Не се користат за рекламирање, профилирање или тренирање модели.</li>
              <li>
                Ниту еден човек не ги чита вашите пораки, освен кога тоа го барате за поддршка или
                кога е строго потребно за безбедност, истрага за злоупотреба или усогласеност со
                закон.
              </li>
              <li>
                Пристапот можете да го отповикате во секое време од Услугата (исклучување) или од
                поставките на вашата{' '}
                <a href="https://myaccount.google.com/permissions" target="_blank" rel="noreferrer">
                  Google
                </a>{' '}
                или{' '}
                <a href="https://account.live.com/consent/Manage" target="_blank" rel="noreferrer">
                  Microsoft
                </a>{' '}
                сметка.
              </li>
            </ul>
          </>
        ),
      },
      {
        title: '6. Споделување и обработувачи',
        body: (
          <>
            <p>Не ги продаваме вашите лични податоци. Ги споделуваме само со:</p>
            <ul>
              <li>
                <strong>Google LLC и Microsoft Corporation</strong> — како ваш избран давател на
                пошта, кога Услугата испраќа или чита пораки во ваше име.
              </li>
              <li>
                <strong>Даватели на хостинг и база на податоци</strong> — Railway (хостинг на
                апликацијата и управуван PostgreSQL во ЕУ) ги обработува записите за сметката,
                токените и дневниците на активност по наши инструкции.
              </li>
              <li>
                <strong>Органи на власта</strong> — кога сме законски обврзани да откриеме или кога е
                потребно за заштита на нашите права или безбедноста на корисниците.
              </li>
            </ul>
          </>
        ),
      },
      {
        title: '7. Задржување',
        body: (
          <ul>
            <li>Податоците за сметката се чуваат додека постои вашата сметка.</li>
            <li>
              OAuth токените се чуваат додека не го исклучите сандачето или не ја избришете сметката,
              и се заменуваат кога повторно ќе се поврзете.
            </li>
            <li>Записите во дневникот на активност се чуваат додека не ја избришете сметката.</li>
            <li>
              Бришењето на сметката го отстранува вашиот кориснички запис заедно со неговите поставки,
              поврзани сметки и дневници на активност.
            </li>
            <li>Хостинг записите ги чува давателот за краток период за безбедносни цели.</li>
          </ul>
        ),
      },
      {
        title: '8. Безбедност',
        body: (
          <p>
            Сообраќајот е шифриран при пренос со HTTPS. Лозинките се хешираат со bcrypt. OAuth
            токените се чуваат на серверот и никогаш не се изложуваат на прелистувачот. Пристапот до
            продукциските податоци е ограничен на операторот. Ниту еден систем не е совршено
            безбеден, затоа користете единствена лозинка и известете нè веднаш ако се сомневате на
            неовластен пристап.
          </p>
        ),
      },
      {
        title: '9. Вашите права',
        body: (
          <>
            <p>
              Во согласност со применливиот закон, можете да побарате пристап до вашите податоци,
              исправка на неточни податоци, бришење, ограничување или приговор на обработката и
              пренослива копија од вашите податоци. Исто така, можете во секое време да ја повлечете
              согласноста за поврзано сандаче. Пишете на {mail} и ќе одговориме во рок од 30 дена.
            </p>
            <p>
              Ако сте во Северна Македонија, можете да поднесете жалба до Агенцијата за заштита на
              личните податоци; ако сте во ЕУ/ЕЕА, можете да се обратите до вашиот национален
              надзорен орган.
            </p>
          </>
        ),
      },
      {
        title: '10. Колачиња',
        body: (
          <p>
            Користиме едно неопходно колаче за да ве држиме најавени (колаче за сесија на NextAuth).
            Не користиме рекламни колачиња, тракери на трети страни ниту аналитички колачиња.
            Блокирањето на колачето за сесија оневозможува најава.
          </p>
        ),
      },
      {
        title: '11. Меѓународни преноси',
        body: (
          <p>
            Нашата апликација и база на податоци се хостирани во Европската Унија. Google и Microsoft
            може да обработуваат податоци надвор од ЕЕА под свои гаранции, како што се стандардните
            договорни клаузули на ЕУ.
          </p>
        ),
      },
      {
        title: '12. Деца',
        body: (
          <p>
            Услугата не е наменета за лица под 16 години и не собираме свесно податоци од деца. Ако
            сметате дека дете создало сметка, контактирајте нè и ќе ја избришеме.
          </p>
        ),
      },
      {
        title: '13. Промени на оваа политика',
        body: (
          <p>
            Можеме да ја ажурираме оваа политика како што се менува Услугата. Датумот „Последно
            ажурирање“ погоре секогаш ја покажува тековната верзија, а за суштински промени ќе
            известиме во апликацијата.
          </p>
        ),
      },
      {
        title: '14. Контакт',
        body: <p>Пишете на {mail} за секое барање за приватност или прашање за оваа политика.</p>,
      },
    ],
  },

  sq: {
    title: 'Politika e privatësisë',
    description:
      'Kjo politikë shpjegon çfarë të dhënash mbledh Prati Plati, pse i mbledhim, sa kohë i mbajmë dhe cilat janë zgjedhjet tuaja.',
    updated: '15 dhjetor 2026',
    sections: [
      {
        title: '1. Kush jemi ne',
        body: (
          <>
            <p>
              Prati Plati (&ldquo;Shërbimi&rdquo;, &ldquo;ne&rdquo;) është një aplikacion web që dërgon
              skedarë si bashkëngjitje email përmes kutisë tuaj Gmail ose Microsoft dhe i ruan
              përgjigjet përsëri në kompjuterin tuaj. Shërbimi operohet nga një zhvillues i pavarur,
              Antonio Atanasov, dhe është i disponueshëm në{' '}
              <a href="https://emailfilemanager-web-production.up.railway.app">
                emailfilemanager-web-production.up.railway.app
              </a>
              .
            </p>
            <p>Për çdo pyetje ose kërkesë privatësie, kontaktoni {mail}.</p>
          </>
        ),
      },
      {
        title: '2. Informacionet që mbledhim',
        body: (
          <>
            <p>Mbledhim vetëm atë që Shërbimi ka nevojë për të funksionuar:</p>
            <ul>
              <li>
                <strong>Të dhënat e llogarisë</strong> — adresa tuaj email, një emër opsional për
                shfaqje dhe fjalëkalimi juaj. Fjalëkalimet ruhen vetëm si hash bcrypt njëdrejtimësh; nuk
                e ruajmë dhe nuk e shohim kurrë fjalëkalimin tuaj të thjeshtë.
              </li>
              <li>
                <strong>Të dhënat e kutisë së lidhur</strong> — kur lidhni Google ose Microsoft,
                ruajmë tokenin e aksesit OAuth, tokenin refresh, skadimin e tokenit, adresën e kutisë
                së lidhur dhe lejet që keni dhënë. Nuk e marrim dhe nuk e ruajmë kurrë fjalëkalimin e
                kutisë tuaj.
              </li>
              <li>
                <strong>Skedarët që dërgoni</strong> — skedarët ngarkohen nga shfletuesi juaj,
                bashkëngjiten në një mesazh dhe i dorëzohen ofruesit tuaj të postës. Përpunohen në
                memorie për kohëzgjatjen e kërkesës dhe nuk mbahen në serverët tanë më pas.
              </li>
              <li>
                <strong>Cilësimet</strong> — adresa e marrësit, emrat e dosjes burimore dhe
                destinacionit, vonesa midis dërgimeve dhe kufiri ditor që konfiguroni.
              </li>
              <li>
                <strong>Regjistri i aktivitetit</strong> — lloji i veprimit, emri i skedarit, marrësi
                ose dërguesi, statusi, një mesazh i shkurtër dhe një vulë kohore, që të mund të
                shihni çfarë bëri Shërbimi.
              </li>
              <li>
                <strong>Të dhëna teknike</strong> — një cookie sesioni që ju mban të identifikuar, plus
                regjistra standardë të serverit (adresa IP, user agent, vula kohore) që mbahen nga
                ofruesi i hostingut për siguri dhe diagnostikim.
              </li>
            </ul>
          </>
        ),
      },
      {
        title: '3. Si i përdorim informacionet tuaja',
        body: (
          <>
            <ul>
              <li>Për të krijuar dhe siguruar llogarinë tuaj dhe për t&rsquo;ju mbajtur të identifikuar.</li>
              <li>Për të dërguar skedarët që zgjidhni te marrësi që konfiguruat, përmes kutisë tuaj.</li>
              <li>Për të kontrolluar dhe shkarkuar përgjigjet nga ai marrës.</li>
              <li>Për të shfaqur historikun e aktivitetit dhe për të zbatuar vonesën dhe kufirin ditor.</li>
              <li>Për të zbuluar abuzimin, për të parandaluar spam-in dhe për të mbajtur Shërbimin të besueshëm.</li>
              <li>Për t&rsquo;iu përgjigjur kërkesave tuaja për mbështetje.</li>
            </ul>
            <p>
              Nuk i përdorim të dhënat tuaja për reklamim, nuk i shesim dhe nuk i përdorim për të
              trajnuar modele të mësimit automatik.
            </p>
          </>
        ),
      },
      {
        title: '4. Bazat ligjore (GDPR)',
        body: (
          <p>
            Aty ku zbatohet GDPR, mbështetemi në: <strong>kryerjen e një kontrate</strong> për të
            ofruar Shërbimin për të cilin u regjistruat; <strong>interesa legjitimë</strong> për
            sigurimin e Shërbimit dhe parandalimin e abuzimit; dhe <strong>pëlqimin tuaj</strong> për
            lidhjen e një kutie, të cilin e jepni përmes ekranit të pëlqimit të Google ose Microsoft
            dhe mund ta tërhiqni në çdo kohë duke shkëputur llogarinë.
          </p>
        ),
      },
      {
        title: '5. Të dhënat e përdoruesve të Google dhe Microsoft',
        body: (
          <>
            <p>
              Prati Plati kërkon akses në Gmail ose Microsoft Graph vetëm për të dërguar mesazhe me
              bashkëngjitje dhe për të lexuar përgjigjet nga marrësi që konfiguruat. Përdorimi ynë i
              informacioneve të marra nga Google API përputhet me{' '}
              <a
                href="https://developers.google.com/terms/api-services-user-data-policy"
                target="_blank"
                rel="noreferrer"
              >
                Politikën e të Dhënave të Përdoruesit të Google API Services
              </a>
              , përfshirë kërkesat e saj për Përdorim të Kufizuar.
            </p>
            <ul>
              <li>Të dhënat e kutisë përdoren vetëm për funksionet e dërgimit dhe mbledhjes së përgjigjeve.</li>
              <li>Nuk shiten, jepen me qira ose ndahen me reklamues ose brokerë të dhënash.</li>
              <li>Nuk përdoren për reklamim, profilizim ose trajnim modelesh.</li>
              <li>
                Asnjë person nuk i lexon mesazhet tuaja, përveç kur ju na e kërkoni për mbështetje, ose
                kur është rreptësisht e nevojshme për siguri, hetim abuzimi ose përputhje me ligjin.
              </li>
              <li>
                Mund ta anuloni aksesin në çdo kohë nga Shërbimi (shkëputje) ose nga cilësimet e
                llogarisë tuaj{' '}
                <a href="https://myaccount.google.com/permissions" target="_blank" rel="noreferrer">
                  Google
                </a>{' '}
                ose{' '}
                <a href="https://account.live.com/consent/Manage" target="_blank" rel="noreferrer">
                  Microsoft
                </a>
                .
              </li>
            </ul>
          </>
        ),
      },
      {
        title: '6. Ndarja dhe përpunuesit',
        body: (
          <>
            <p>Nuk i shesim të dhënat tuaja personale. I ndajmë vetëm me:</p>
            <ul>
              <li>
                <strong>Google LLC dhe Microsoft Corporation</strong> — si ofruesi juaj i zgjedhur i
                postës, kur Shërbimi dërgon ose lexon mesazhe në emrin tuaj.
              </li>
              <li>
                <strong>Ofruesit e hostingut dhe bazës së të dhënave</strong> — Railway (hosting i
                aplikacionit dhe PostgreSQL i menaxhuar në BE) përpunon të dhënat e llogarisë, tokenat
                dhe regjistrat e aktivitetit sipas udhëzimeve tona.
              </li>
              <li>
                <strong>Autoritetet</strong> — kur jemi ligjërisht të detyruar të zbulojmë, ose kur
                është e nevojshme për të mbrojtur të drejtat tona ose sigurinë e përdoruesve.
              </li>
            </ul>
          </>
        ),
      },
      {
        title: '7. Ruajtja',
        body: (
          <ul>
            <li>Të dhënat e llogarisë mbahen sa kohë ekziston llogaria juaj.</li>
            <li>
              Tokenat OAuth mbahen derisa të shkëputni kutinë ose të fshini llogarinë, dhe zëvendësohen
              kur rilidheni.
            </li>
            <li>Regjistrimet e aktivitetit mbahen derisa të fshini llogarinë.</li>
            <li>
              Fshirja e llogarisë heq të dhënat tuaja të përdoruesit bashkë me cilësimet, llogaritë e
              lidhura dhe regjistrat e aktivitetit.
            </li>
            <li>Regjistrat e hostingut mbahen për një periudhë të shkurtër nga ofruesi për siguri.</li>
          </ul>
        ),
      },
      {
        title: '8. Siguria',
        body: (
          <p>
            Trafiku kriptohet gjatë transmetimit me HTTPS. Fjalëkalimet hashohen me bcrypt. Tokenat
            OAuth ruhen në server dhe nuk ekspozohen kurrë në shfletues. Aksesi në të dhënat e
            prodhimit është i kufizuar vetëm për operatorin. Asnjë sistem nuk është plotësisht i
            sigurt, prandaj përdorni një fjalëkalim unik dhe na njoftoni menjëherë nëse dyshoni për
            akses të paautorizuar.
          </p>
        ),
      },
      {
        title: '9. Të drejtat tuaja',
        body: (
          <>
            <p>
              Në varësi të ligjit të zbatueshëm, mund të kërkoni akses në të dhënat tuaja, korrigjim të
              të dhënave të pasakta, fshirje, kufizim ose kundërshtim të përpunimit dhe një kopje të
              transferueshme të të dhënave tuaja. Gjithashtu mund të tërhiqni pëlqimin për një kuti të
              lidhur në çdo kohë. Shkruani në {mail} dhe do të përgjigjemi brenda 30 ditëve.
            </p>
            <p>
              Nëse jeni në Maqedoninë e Veriut, mund të paraqisni ankesë në Agjencinë për Mbrojtjen e
              të Dhënave Personale; nëse jeni në BE/EEA, mund të ankoheni në autoritetin tuaj
              kombëtar mbikëqyrës.
            </p>
          </>
        ),
      },
      {
        title: '10. Cookies',
        body: (
          <p>
            Përdorim një cookie thelbësore për t&rsquo;ju mbajtur të identifikuar (një cookie sesioni
            NextAuth). Nuk përdorim cookies reklamimi, gjurmues të palëve të treta ose cookies
            analitike. Bllokimi i cookie-t të sesionit parandalon hyrjen.
          </p>
        ),
      },
      {
        title: '11. Transferimet ndërkombëtare',
        body: (
          <p>
            Aplikacioni dhe baza e të dhënave hostohen në Bashkimin Europian. Google dhe Microsoft
            mund të përpunojnë të dhëna jashtë EEA sipas garancive të tyre, si Klauzolat Kontraktuale
            Standarde të BE-së.
          </p>
        ),
      },
      {
        title: '12. Fëmijët',
        body: (
          <p>
            Shërbimi nuk është i destinuar për persona nën 16 vjeç dhe nuk mbledhim me dijeni të dhëna
            nga fëmijët. Nëse mendoni se një fëmijë ka krijuar një llogari, na kontaktoni dhe do ta
            fshijmë.
          </p>
        ),
      },
      {
        title: '13. Ndryshimet në këtë politikë',
        body: (
          <p>
            Mund ta përditësojmë këtë politikë ndërsa Shërbimi ndryshon. Data &ldquo;Përditësuar së
            fundmi&rdquo; më sipër tregon gjithmonë versionin aktual, dhe ndryshimet materiale do të
            njoftohen në aplikacion.
          </p>
        ),
      },
      {
        title: '14. Kontakt',
        body: <p>Shkruani në {mail} për çdo kërkesë privatësie ose pyetje rreth kësaj politike.</p>,
      },
    ],
  },
}
