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

export const termsContent: Record<LegalLocale, LegalDocContent> = {
  en: {
    title: 'Terms of Service',
    description:
      'These terms govern your use of Prati Plati. By creating an account or using the Service, you agree to them.',
    updated: 'December 15, 2026',
    sections: [
      {
        title: '1. Acceptance of these terms',
        body: (
          <p>
            These Terms of Service (&ldquo;Terms&rdquo;) form a binding agreement between you and
            Antonio Atanasov, the operator of Prati Plati (&ldquo;the Service&rdquo;). By signing up,
            signing in or using the Service, you accept these Terms and our{' '}
            <a href="/privacy">Privacy Policy</a>. If you do not agree, do not use the Service.
          </p>
        ),
      },
      {
        title: '2. The Service',
        body: (
          <p>
            Prati Plati lets you attach files in the browser, send them as email attachments through
            your own Gmail or Microsoft mailbox, and collect the replies from a recipient you
            configure so you can save the returned files to your computer. The Service acts only as a
            tool that operates your mailbox on your instructions; it is not an email provider and
            does not deliver mail itself.
          </p>
        ),
      },
      {
        title: '3. Your account',
        body: (
          <ul>
            <li>You must provide a valid email address and keep your credentials accurate.</li>
            <li>
              You are responsible for keeping your password confidential and for all activity under
              your account.
            </li>
            <li>You must be at least 16 years old and legally able to enter this agreement.</li>
            <li>
              One account is for one person or one organisation. Do not share credentials or resell
              access.
            </li>
            <li>Tell us immediately if you suspect unauthorised use of your account.</li>
          </ul>
        ),
      },
      {
        title: '4. Connected mailboxes',
        body: (
          <ul>
            <li>
              You may connect a Google or Microsoft account. You confirm you are authorised to grant
              access to that mailbox.
            </li>
            <li>
              Your use of that mailbox remains subject to Google&rsquo;s and Microsoft&rsquo;s own
              terms, quotas and policies.
            </li>
            <li>
              Tokens can expire or be revoked, by you or by the provider. In that case sending and
              reply collection stop until you reconnect, and the Service will ask you to reconnect.
            </li>
            <li>You can disconnect a mailbox at any time from the app.</li>
          </ul>
        ),
      },
      {
        title: '5. Acceptable use',
        body: (
          <>
            <p>You agree not to use the Service to:</p>
            <ul>
              <li>Send unsolicited bulk email, spam, chain messages or phishing.</li>
              <li>Send content that is unlawful, infringing, malicious or contains malware.</li>
              <li>Impersonate another person or misrepresent your affiliation.</li>
              <li>Circumvent provider sending limits, quotas or anti-abuse controls.</li>
              <li>
                Probe, scan, overload or attempt to gain unauthorised access to the Service or other
                users&rsquo; data.
              </li>
              <li>Reverse engineer, copy or resell the Service except as permitted by law.</li>
            </ul>
            <p>
              We may suspend or terminate an account that violates these rules, and may report
              unlawful activity to the relevant authorities.
            </p>
          </>
        ),
      },
      {
        title: '6. Your content',
        body: (
          <>
            <p>
              You keep all rights to the files and messages you process. You grant us a limited
              licence to handle that content solely to deliver it to your mail provider and to collect
              the replies, as described in the Privacy Policy. We do not claim ownership of your
              content and do not use it for any other purpose.
            </p>
            <p>
              You are solely responsible for having the right to send the files you upload and for the
              personal data of third parties contained in them.
            </p>
          </>
        ),
      },
      {
        title: '7. Limits and fair use',
        body: (
          <ul>
            <li>Up to 100 files per send, with a maximum of 18 MB per file.</li>
            <li>A configurable delay between sends and a default daily cap of 400 sends per account.</li>
            <li>
              Additional limits apply from your mail provider (for example Gmail or Microsoft 365
              sending quotas and attachment size limits).
            </li>
            <li>
              We may change these limits to protect the Service and its providers, and will show the
              current values in the app.
            </li>
          </ul>
        ),
      },
      {
        title: '8. Availability and changes',
        body: (
          <p>
            The Service is provided on an &ldquo;as is&rdquo; and &ldquo;as available&rdquo; basis. We
            do not guarantee uninterrupted or error-free operation, and we may modify, suspend or
            discontinue features at any time. Planned maintenance and provider outages may interrupt
            sending or reply collection.
          </p>
        ),
      },
      {
        title: '9. Disclaimer of warranties',
        body: (
          <p>
            To the maximum extent permitted by law, we disclaim all warranties, express or implied,
            including merchantability, fitness for a particular purpose, non-infringement and
            uninterrupted availability. We do not warrant that a message will be delivered, that a
            reply will be received, or that a file will not be altered or rejected by a mail provider.
          </p>
        ),
      },
      {
        title: '10. Limitation of liability',
        body: (
          <p>
            To the maximum extent permitted by law, we are not liable for indirect, incidental,
            special, consequential or punitive damages, nor for lost profits, lost data, lost files,
            missed deadlines or business interruption. Our total liability for any claim relating to
            the Service is limited to the amount you paid us in the twelve months before the claim, or
            EUR 50 if you paid nothing. Nothing in these Terms excludes liability that cannot be
            excluded by law.
          </p>
        ),
      },
      {
        title: '11. Indemnity',
        body: (
          <p>
            You agree to indemnify and hold us harmless from claims, damages and costs arising from
            your content, your use of the Service in breach of these Terms, or your violation of
            another person&rsquo;s rights or of applicable law.
          </p>
        ),
      },
      {
        title: '12. Termination',
        body: (
          <p>
            You may stop using the Service and delete your account at any time. We may suspend or
            terminate your access if you breach these Terms, if required by law, or if continuing
            would expose the Service or its providers to risk. On termination your right to use the
            Service ends and your data is handled as described in the Privacy Policy.
          </p>
        ),
      },
      {
        title: '13. Third-party services',
        body: (
          <p>
            The Service depends on Google, Microsoft and our hosting provider. Their availability,
            terms and privacy practices are outside our control, and we are not responsible for their
            acts or omissions.
          </p>
        ),
      },
      {
        title: '14. Changes to these terms',
        body: (
          <p>
            We may update these Terms as the Service evolves. The &ldquo;Last updated&rdquo; date above
            shows the current version. Material changes will be announced in the app, and continued
            use after a change means you accept the updated Terms.
          </p>
        ),
      },
      {
        title: '15. Governing law',
        body: (
          <p>
            These Terms are governed by the laws of North Macedonia, without regard to
            conflict-of-law rules. The courts of Skopje have exclusive jurisdiction over disputes,
            without prejudice to mandatory consumer protections in your country of residence.
          </p>
        ),
      },
      {
        title: '16. Contact',
        body: <p>Questions about these Terms? Email {mail}.</p>,
      },
    ],
  },

  mk: {
    title: 'Услови за користење',
    description:
      'Овие услови го уредуваат вашето користење на Prati Plati. Со создавање сметка или користење на Услугата, вие се согласувате со нив.',
    updated: '15 декември 2026',
    sections: [
      {
        title: '1. Прифаќање на овие услови',
        body: (
          <p>
            Овие Услови за користење („Услови“) претставуваат обврзувачки договор меѓу вас и Антонио
            Атанасов, операторот на Prati Plati („Услугата“). Со регистрација, најава или користење
            на Услугата, ги прифаќате овие Услови и нашата <a href="/privacy">Политика за приватност</a>
            . Ако не се согласувате, не користете ја Услугата.
          </p>
        ),
      },
      {
        title: '2. Услугата',
        body: (
          <p>
            Prati Plati ви овозможува да прикачувате датотеки во прелистувачот, да ги испраќате како
            прилози кон е-пошта преку вашата сопствена Gmail или Microsoft поштенска сандаче и да ги
            собирате одговорите од примачот што ќе го поставите, за да ги зачувате вратените датотеки
            на вашиот компјутер. Услугата делува само како алатка што работи со вашето сандаче по ваши
            инструкции; таа не е давател на е-пошта и не ја доставува поштата сама.
          </p>
        ),
      },
      {
        title: '3. Вашата сметка',
        body: (
          <ul>
            <li>Мора да наведете валидна адреса за е-пошта и да ги одржувате точни вашите податоци за најава.</li>
            <li>
              Одговорни сте за чување на вашата лозинка во тајност и за сите активности под вашата
              сметка.
            </li>
            <li>Мора да имате најмалку 16 години и правно да можете да го склучите овој договор.</li>
            <li>
              Една сметка е за едно лице или една организација. Не споделувајте податоци за најава и
              не препродавајте пристап.
            </li>
            <li>Известете нè веднаш ако се сомневате на неовластено користење на вашата сметка.</li>
          </ul>
        ),
      },
      {
        title: '4. Поврзани сандачиња',
        body: (
          <ul>
            <li>
              Можете да поврзете Google или Microsoft сметка. Потврдувате дека сте овластени да дадете
              пристап до тоа сандаче.
            </li>
            <li>
              Вашето користење на тоа сандаче останува предмет на условите, квотите и политиките на
              Google и Microsoft.
            </li>
            <li>
              Токените може да истечат или да бидат отповикани, од вас или од давателот. Во тој случај
              испраќањето и собирањето одговори запираат додека не се поврзете повторно, а Услугата ќе
              ве замоли да се поврзете.
            </li>
            <li>Можете да го исклучите сандачето во секое време од апликацијата.</li>
          </ul>
        ),
      },
      {
        title: '5. Прифатливо користење',
        body: (
          <>
            <p>Се согласувате да не ја користите Услугата за:</p>
            <ul>
              <li>Испраќање несакана масовна е-пошта, спам, верижни пораки или фишинг.</li>
              <li>Испраќање содржина што е незаконска, што повредува права или содржи малициозен код.</li>
              <li>Претставување како друго лице или погрешно претставување на вашата поврзаност.</li>
              <li>Заобиколување на лимитите за испраќање, квотите или анти-абуз контролите на давателот.</li>
              <li>
                Испитување, скенирање, преоптоварување или обид за неовластен пристап до Услугата или
                податоците на други корисници.
              </li>
              <li>Обратно инженерство, копирање или препродажба на Услугата, освен ако законот го дозволува.</li>
            </ul>
            <p>
              Можеме да суспендираме или да прекинеме сметка што ги крши овие правила и да пријавиме
              незаконска активност до надлежните органи.
            </p>
          </>
        ),
      },
      {
        title: '6. Вашата содржина',
        body: (
          <>
            <p>
              Ги задржувате сите права на датотеките и пораките што ги обработувате. Ни давате
              ограничена лиценца да ја обработуваме таа содржина исклучиво за да ја доставиме до вашиот
              давател на пошта и да ги собереме одговорите, како што е опишано во Политиката за
              приватност. Не бараме сопственост над вашата содржина и не ја користиме за друга цел.
            </p>
            <p>
              Исклучиво вие сте одговорни за тоа да имате право да ги испратите датотеките што ги
              прикачувате и за личните податоци на трети лица што се содржат во нив.
            </p>
          </>
        ),
      },
      {
        title: '7. Лимити и правично користење',
        body: (
          <ul>
            <li>До 100 датотеки по испраќање, со максимум 18 MB по датотека.</li>
            <li>Конфигурирано одложување меѓу испраќања и стандарден дневен лимит од 400 испраќања по сметка.</li>
            <li>
              Дополнителни лимити важат од вашиот давател на пошта (на пример квотите за испраќање и
              лимитите за големина на прилози на Gmail или Microsoft 365).
            </li>
            <li>
              Можеме да ги менуваме овие лимити за да ги заштитиме Услугата и нејзините даватели, а
              тековните вредности ќе ги прикажуваме во апликацијата.
            </li>
          </ul>
        ),
      },
      {
        title: '8. Достапност и промени',
        body: (
          <p>
            Услугата се обезбедува „каква што е“ и „како што е достапна“. Не гарантираме непречено или
            безгрешно работење и можеме да ги менуваме, суспендираме или укинеме функциите во секое
            време. Планираното одржување и прекините кај давателите може да го прекинат испраќањето
            или собирањето одговори.
          </p>
        ),
      },
      {
        title: '9. Исклучување на гаранции',
        body: (
          <p>
            Во максималната мера дозволена со закон, ги исклучуваме сите гаранции, изречни или
            имплицитни, вклучително продажна вредност, соодветност за одредена цел, неповредување на
            права и непречена достапност. Не гарантираме дека пораката ќе биде доставена, дека ќе биде
            примен одговор или дека давателот на пошта нема да ја измени или одбие датотеката.
          </p>
        ),
      },
      {
        title: '10. Ограничување на одговорноста',
        body: (
          <p>
            Во максималната мера дозволена со закон, не сме одговорни за индиректна, случајна,
            посебна, последователна или казнена штета, ниту за изгубена добивка, изгубени податоци,
            изгубени датотеки, пропуштени рокови или прекин на работењето. Нашата вкупна одговорност
            за секое барање поврзано со Услугата е ограничена на износот што ни го плативте во
            дванаесетте месеци пред барањето, или 50 евра ако не плативте ништо. Ништо во овие Услови
            не исклучува одговорност што не може да се исклучи со закон.
          </p>
        ),
      },
      {
        title: '11. Обештетување',
        body: (
          <p>
            Се согласувате да нè обештетите и да нè држите бесштетни од барања, штети и трошоци што
            произлегуваат од вашата содржина, од вашето користење на Услугата спротивно на овие Услови
            или од повреда на правата на друго лице или на применливиот закон.
          </p>
        ),
      },
      {
        title: '12. Прекин',
        body: (
          <p>
            Можете да престанете да ја користите Услугата и да ја избришете вашата сметка во секое
            време. Можеме да го суспендираме или прекинеме вашиот пристап ако ги прекршите овие Услови,
            ако тоа го бара закон или ако продолжувањето би ја изложило Услугата или нејзините даватели
            на ризик. Со прекинот престанува вашето право да ја користите Услугата, а вашите податоци
            се обработуваат како што е опишано во Политиката за приватност.
          </p>
        ),
      },
      {
        title: '13. Услуги на трети страни',
        body: (
          <p>
            Услугата зависи од Google, Microsoft и нашиот давател на хостинг. Нивната достапност,
            услови и практики за приватност се надвор од наша контрола и не сме одговорни за нивните
            дејства или пропусти.
          </p>
        ),
      },
      {
        title: '14. Промени на овие услови',
        body: (
          <p>
            Можеме да ги ажурираме овие Услови како што се развива Услугата. Датумот „Последно
            ажурирање“ погоре ја покажува тековната верзија. За суштински промени ќе известиме во
            апликацијата, а продолженото користење по промената значи дека ги прифаќате ажурираните
            Услови.
          </p>
        ),
      },
      {
        title: '15. Применливо право',
        body: (
          <p>
            Овие Услови се уредени со законите на Северна Македонија, без оглед на правилата за
            судир на закони. Судовите во Скопје имаат исклучива надлежност за спорови, без да се
            засегне задолжителната заштита на потрошувачите во вашата земја на престој.
          </p>
        ),
      },
      {
        title: '16. Контакт',
        body: <p>Прашања за овие Услови? Пишете на {mail}.</p>,
      },
    ],
  },

  sq: {
    title: 'Kushtet e shërbimit',
    description:
      'Këto kushte rregullojnë përdorimin tuaj të Prati Plati. Duke krijuar një llogari ose duke përdorur Shërbimin, ju pranoni ato.',
    updated: '15 dhjetor 2026',
    sections: [
      {
        title: '1. Pranimi i këtyre kushteve',
        body: (
          <p>
            Këto Kushte të Shërbimit (&ldquo;Kushtet&rdquo;) përbëjnë një marrëveshje detyruese midis
            jush dhe Antonio Atanasov, operatori i Prati Plati (&ldquo;Shërbimi&rdquo;). Duke u
            regjistruar, duke u identifikuar ose duke përdorur Shërbimin, ju pranoni këto Kushte dhe{' '}
            <a href="/privacy">Politikën tonë të Privatësisë</a>. Nëse nuk pajtoheni, mos e përdorni
            Shërbimin.
          </p>
        ),
      },
      {
        title: '2. Shërbimi',
        body: (
          <p>
            Prati Plati ju lejon të bashkëngjitni skedarë në shfletues, t&rsquo;i dërgoni si
            bashkëngjitje email përmes kutisë tuaj Gmail ose Microsoft dhe të mblidhni përgjigjet nga
            një marrës që konfiguroni, që t&rsquo;i ruani skedarët e kthyer në kompjuterin tuaj.
            Shërbimi vepron vetëm si një mjet që operon kutinë tuaj sipas udhëzimeve tuaja; nuk është
            ofrues email dhe nuk e dorëzon vetë postën.
          </p>
        ),
      },
      {
        title: '3. Llogaria juaj',
        body: (
          <ul>
            <li>Duhet të jepni një adresë email të vlefshme dhe t&rsquo;i mbani të sakta kredencialet tuaja.</li>
            <li>
              Ju jeni përgjegjës për mbajtjen konfidenciale të fjalëkalimit dhe për çdo aktivitet nën
              llogarinë tuaj.
            </li>
            <li>Duhet të jeni të paktën 16 vjeç dhe ligjërisht të aftë të lidhni këtë marrëveshje.</li>
            <li>
              Një llogari është për një person ose një organizatë. Mos i ndani kredencialet dhe mos e
              rishisni aksesin.
            </li>
            <li>Na njoftoni menjëherë nëse dyshoni për përdorim të paautorizuar të llogarisë tuaj.</li>
          </ul>
        ),
      },
      {
        title: '4. Kutitë e lidhura',
        body: (
          <ul>
            <li>
              Mund të lidhni një llogari Google ose Microsoft. Ju konfirmoni se jeni të autorizuar të
              jepni akses në atë kuti.
            </li>
            <li>
              Përdorimi juaj i asaj kutie mbetet subjekt i kushteve, kuotave dhe politikave të Google
              dhe Microsoft.
            </li>
            <li>
              Tokenat mund të skadojnë ose të anulohen, nga ju ose nga ofruesi. Në atë rast dërgimi dhe
              mbledhja e përgjigjeve ndalen derisa të rilidheni, dhe Shërbimi do t&rsquo;ju kërkojë të
              rilidheni.
            </li>
            <li>Mund të shkëputni një kuti në çdo kohë nga aplikacioni.</li>
          </ul>
        ),
      },
      {
        title: '5. Përdorim i pranueshëm',
        body: (
          <>
            <p>Ju pranoni të mos e përdorni Shërbimin për:</p>
            <ul>
              <li>Dërgimin e email-it masiv të padëshiruar, spam, mesazheve zinxhir ose phishing.</li>
              <li>Dërgimin e përmbajtjes së paligjshme, që shkel të drejta, keqdashëse ose me malware.</li>
              <li>Të shtiret si një person tjetër ose të keqinterpretojë lidhjen tuaj.</li>
              <li>Anashkalimin e kufizimeve të dërgimit, kuotave ose kontrolleve anti-abuzim të ofruesit.</li>
              <li>
                Provimin, skanimin, mbingarkimin ose tentimin për akses të paautorizuar në Shërbim ose
                në të dhënat e përdoruesve të tjerë.
              </li>
              <li>Rindërtimin, kopjimin ose rishitjen e Shërbimit, përveç kur ligji e lejon.</li>
            </ul>
            <p>
              Mund të pezullojmë ose të ndërpresim një llogari që shkel këto rregulla dhe mund të
              raportojmë aktivitet të paligjshëm te autoritetet përkatëse.
            </p>
          </>
        ),
      },
      {
        title: '6. Përmbajtja juaj',
        body: (
          <>
            <p>
              Ju mbani të gjitha të drejtat mbi skedarët dhe mesazhet që përpunoni. Ju na jepni një
              licencë të kufizuar për të trajtuar atë përmbajtje vetëm për ta dorëzuar te ofruesi juaj i
              postës dhe për të mbledhur përgjigjet, siç përshkruhet në Politikën e Privatësisë. Nuk
              kërkojmë pronësi mbi përmbajtjen tuaj dhe nuk e përdorim për asnjë qëllim tjetër.
            </p>
            <p>
              Ju jeni plotësisht përgjegjës për të pasur të drejtën për të dërguar skedarët që
              ngarkoni dhe për të dhënat personale të palëve të treta që përmbajnë.
            </p>
          </>
        ),
      },
      {
        title: '7. Kufizimet dhe përdorimi i drejtë',
        body: (
          <ul>
            <li>Deri në 100 skedarë për dërgim, me maksimum 18 MB për skedar.</li>
            <li>Një vonesë e konfigurueshme midis dërgimeve dhe një kufi ditor prej 400 dërgimesh për llogari.</li>
            <li>
              Kufizime shtesë zbatohen nga ofruesi juaj i postës (për shembull kuotat e dërgimit dhe
              kufijtë e madhësisë së bashkëngjitjeve të Gmail ose Microsoft 365).
            </li>
            <li>
              Mund t&rsquo;i ndryshojmë këto kufizime për të mbrojtur Shërbimin dhe ofruesit e tij, dhe
              do t&rsquo;i shfaqim vlerat aktuale në aplikacion.
            </li>
          </ul>
        ),
      },
      {
        title: '8. Disponueshmëria dhe ndryshimet',
        body: (
          <p>
            Shërbimi ofrohet &ldquo;sic është&rdquo; dhe &ldquo;sipas disponueshmërisë&rdquo;. Nuk
            garantojmë funksionim të pandërprerë ose pa gabime, dhe mund të modifikojmë, pezullojmë ose
            ndërpresim funksione në çdo kohë. Mirëmbajtja e planifikuar dhe ndërprerjet e ofruesit mund
            të ndërpresin dërgimin ose mbledhjen e përgjigjeve.
          </p>
        ),
      },
      {
        title: '9. Përjashtimi i garancive',
        body: (
          <p>
            Në masën maksimale të lejuar me ligj, përjashtojmë të gjitha garancitë, të shprehura ose të
            nënkuptuara, përfshirë tregtueshmërinë, përshtatshmërinë për një qëllim të caktuar,
            mospërshkeljen dhe disponueshmërinë e pandërprerë. Nuk garantojmë që një mesazh do të
            dorëzohet, që një përgjigje do të merret, ose që një skedar nuk do të ndryshohet ose
            refuzohet nga një ofrues poste.
          </p>
        ),
      },
      {
        title: '10. Kufizimi i përgjegjësisë',
        body: (
          <p>
            Në masën maksimale të lejuar me ligj, nuk jemi përgjegjës për dëme indirekte, të rastësishme,
            të veçanta, pasuese ose ndëshkuese, as për fitime të humbura, të dhëna të humbura, skedarë të
            humbur, afate të humbura ose ndërprerje biznesi. Përgjegjësia jonë totale për çdo kërkesë
            lidhur me Shërbimin kufizohet në shumën që na keni paguar në dymbëdhjetë muajt para kërkesës,
            ose 50 EUR nëse nuk keni paguar asgjë. Asgjë në këto Kushte nuk përjashton përgjegjësinë që
            nuk mund të përjashtohet me ligj.
          </p>
        ),
      },
      {
        title: '11. Kompensimi',
        body: (
          <p>
            Ju pranoni të na kompensoni dhe të na mbani të padëmtuar nga kërkesa, dëme dhe kosto që
            rrjedhin nga përmbajtja juaj, nga përdorimi juaj i Shërbimit në kundërshtim me këto Kushte,
            ose nga shkelja e të drejtave të një personi tjetër ose e ligjit të zbatueshëm.
          </p>
        ),
      },
      {
        title: '12. Ndërprerja',
        body: (
          <p>
            Mund të ndaloni përdorimin e Shërbimit dhe të fshini llogarinë tuaj në çdo kohë. Mund të
            pezullojmë ose ndërpresim aksesin tuaj nëse shkelni këto Kushte, nëse ligji e kërkon, ose
            nëse vazhdimi do të ekspozonte Shërbimin ose ofruesit e tij ndaj rrezikut. Me ndërprerjen
            përfundon e drejta juaj për të përdorur Shërbimin dhe të dhënat tuaja trajtohen siç
            përshkruhet në Politikën e Privatësisë.
          </p>
        ),
      },
      {
        title: '13. Shërbimet e palëve të treta',
        body: (
          <p>
            Shërbimi varet nga Google, Microsoft dhe ofruesi ynë i hostingut. Disponueshmëria, kushtet
            dhe praktikat e tyre të privatësisë janë jashtë kontrollit tonë dhe nuk jemi përgjegjës për
            veprimet ose mosveprimet e tyre.
          </p>
        ),
      },
      {
        title: '14. Ndryshimet në këto kushte',
        body: (
          <p>
            Mund t&rsquo;i përditësojmë këto Kushte ndërsa Shërbimi evoluon. Data &ldquo;Përditësuar së
            fundmi&rdquo; më sipër tregon versionin aktual. Ndryshimet materiale do të njoftohen në
            aplikacion, dhe përdorimi i vazhdueshëm pas një ndryshimi do të thotë që ju pranoni Kushtet e
            përditësuara.
          </p>
        ),
      },
      {
        title: '15. Ligji i zbatueshëm',
        body: (
          <p>
            Këto Kushte rregullohen nga ligjet e Maqedonisë së Veriut, pa marrë parasysh rregullat e
            konfliktit të ligjeve. Gjykatat e Shkupit kanë juridiksion ekskluziv për mosmarrëveshjet, pa
            cenuar mbrojtjen e detyrueshme të konsumatorëve në vendin tuaj të qëndrimit.
          </p>
        ),
      },
      {
        title: '16. Kontakt',
        body: <p>Pyetje rreth këtyre Kushteve? Shkruani në {mail}.</p>,
      },
    ],
  },
}
