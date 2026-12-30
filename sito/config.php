<?php
/*
 * Dati di ClantoDesk: è l'unico file da modificare.
 * Usare solo dati pubblici: niente password, token o dati personali.
 */
return [
    // 'clantodesk' = programma senza marchio, con tutti i download.
    'partner'      => 'clantodesk',

    // Nome del programma, ragione sociale e nome breve dell'azienda.
    'name'         => 'ClantoDesk',
    'company'      => 'Clanto Services srls',
    'companyShort' => 'Clanto',

    // Vuoto = icona del programma. Oppure il nome di un'immagine accanto a questo file.
    'logo'         => '',

    // Contatti. Lasciare '' per nascondere una voce.
    'website'      => 'https://clanto.it',
    'supportUrl'   => 'https://supporto.clanto.it/',
    'email'        => '',
    'phone'        => '',
    'privacyUrl'   => 'https://supporto.clanto.it/documentazione/privacy-clantodesk/',

    // Colore di link e pulsanti.
    'accentColor'  => '#1456f0',

    // Download oltre a Windows e macOS: chiave di clantodesk.php (o indirizzo https), sistema, testo.
    'moreDownloads' => [
        ['win_x86_sciter', 'Windows', 'Windows 32 bit — .exe'],
        ['linux_deb_x64', 'Linux', 'Linux .deb (Debian, Ubuntu)'],
        ['linux_rpm_x64', 'Linux', 'Linux .rpm (Fedora, RHEL)'],
        ['linux_rpm_suse_x64', 'Linux', 'Linux .rpm (openSUSE)'],
        ['linux_app_x64', 'Linux', 'Linux AppImage'],
        ['linux_deb_arm', 'Linux', 'Linux ARM64 .deb'],
        ['linux_rpm_arm', 'Linux', 'Linux ARM64 .rpm (Fedora, RHEL)'],
        ['linux_app_arm', 'Linux', 'Linux ARM64 AppImage'],
        ['https://play.google.com/store/apps/details?id=it.clanto.clantodesk', 'Android', 'Android — Google Play'],
    ],
];
