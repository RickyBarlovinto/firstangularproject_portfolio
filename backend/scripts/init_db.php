<?php

declare(strict_types=1);

require_once __DIR__ . '/../src/Database.php';

use PortfolioBackend\Database;

$database = new Database(__DIR__ . '/../database/database.sqlite');
$pdo = $database->connection();

$schema = file_get_contents(__DIR__ . '/../database/schema.sql');
if ($schema === false) {
    fwrite(STDERR, "Unable to read schema file.\n");
    exit(1);
}

$pdo->exec($schema);
$pdo->exec('DELETE FROM portfolio_content');
$pdo->exec('DELETE FROM admin_users');
$pdo->exec('DELETE FROM contact_messages');
$pdo->exec("DELETE FROM sqlite_sequence WHERE name IN ('admin_users', 'contact_messages')");

$portfolio = [
    'hero' => [
        'eyebrow' => 'Freelance Web, Mobile, and UI/UX Designer',
        'name' => 'Ricky Barlovinto',
        'title' => 'Building clean and professional digital experiences',
        'tagline' => 'I design and build modern websites, mobile app concepts, and polished user interfaces that are clear, purposeful, and easy to use.',
        'typingWords' => ["Hi, I'm Ricky...", 'Web Designer...', 'App Developer...'],
        'profileImage' => '/assets/image/profile.jpg',
        'availabilityText' => 'Available for freelance collaborations',
        'profileLinkLabel' => 'GitHub Portfolio',
        'profileLinkHref' => 'https://github.com/RickyBarlovinto',
        'badgeTop' => 'Web Apps',
        'badgeBottom' => 'Mobile UI'
    ],
    'socialLinks' => [
        ['id' => 1, 'icon' => 'pi pi-facebook', 'label' => 'Facebook', 'href' => 'https://www.facebook.com/'],
        ['id' => 2, 'icon' => 'pi pi-instagram', 'label' => 'Instagram', 'href' => 'https://www.instagram.com/rikki_maru.xx/'],
        ['id' => 3, 'icon' => 'pi pi-github', 'label' => 'GitHub', 'href' => 'https://github.com/RickyBarlovinto']
    ],
    'stats' => [
        ['id' => 1, 'value' => '5+', 'label' => 'Projects showcased'],
        ['id' => 2, 'value' => '4+', 'label' => 'Experience stories added'],
        ['id' => 3, 'value' => '3', 'label' => 'Freelance services offered']
    ],
    'about' => [
        'eyebrow' => 'About Me',
        'heading' => 'Curious, growth-focused, and committed to building useful products.',
        'description' => 'I am Ricky Barlovinto, a developer and designer who enjoys turning ideas into digital experiences that feel clean, practical, and easy to understand. I am continuously improving my craft, learning new tools, and building web and mobile applications that balance usability, performance, and strong visual presentation.',
        'journeyTitle' => 'My Journey',
        'journey' => [
            'Mangloy Elementary School',
            'Laak National High School MES',
            'Laak National High School (Senior High)',
            'Aces Tagum College Inc – Bachelor of Science in Information Technology (3rd Year)'
        ]
    ],
    'experiences' => [
        ['id' => 1, 'title' => 'Cooperative Assistant', 'detail' => 'Managed day-to-day responsibilities with care, developed strong work discipline, and learned the value of dependable service.'],
        ['id' => 2, 'title' => 'Construction Team Member', 'detail' => 'Worked in a fast-paced environment that strengthened my resilience, teamwork, and attention to detail.'],
        ['id' => 3, 'title' => 'Working Student', 'detail' => 'Balanced academic and work responsibilities while continuing to grow my technical and professional skills.'],
        ['id' => 4, 'title' => 'Mobile App Developer', 'detail' => 'Created mobile app concepts with a strong focus on usability, clear user flows, and practical feature planning.']
    ],
    'hobbies' => [
        ['id' => 1, 'title' => 'Exploration', 'icon' => 'pi pi-compass'],
        ['id' => 2, 'title' => 'Online Games', 'icon' => 'pi pi-desktop'],
        ['id' => 3, 'title' => 'Planting', 'icon' => 'pi pi-sparkles'],
        ['id' => 4, 'title' => 'Raising Farm Animals', 'icon' => 'pi pi-home'],
        ['id' => 5, 'title' => 'Adventures', 'icon' => 'pi pi-send'],
        ['id' => 6, 'title' => 'Discovering', 'icon' => 'pi pi-search'],
        ['id' => 7, 'title' => 'Fishing', 'icon' => 'pi pi-map'],
        ['id' => 8, 'title' => 'Spearfishing', 'icon' => 'pi pi-wave-pulse']
    ],
    'services' => [
        'eyebrow' => 'Services',
        'heading' => 'Freelance support for websites, mobile apps, and thoughtful product design.',
        'items' => [
            ['id' => 1, 'title' => 'Web Development', 'description' => 'I build modern websites and dashboards with responsive layouts, clean structure, and a professional finish.'],
            ['id' => 2, 'title' => 'Mobile App Development', 'description' => 'I create mobile app experiences that feel intuitive, efficient, and comfortable for real users.'],
            ['id' => 3, 'title' => 'UI/UX Design', 'description' => 'I design thoughtful wireframes and polished interfaces that prioritize clarity, usability, and visual consistency.']
        ]
    ],
    'testimonials' => [
        'eyebrow' => 'Testimonials',
        'heading' => 'Feedback that reflects the care, clarity, and professionalism behind my work.',
        'items' => [
            ['id' => 1, 'name' => 'Client Collaboration', 'role' => 'Web Project Feedback', 'quote' => 'Ricky communicates well, listens closely to project needs, and delivers interfaces that feel clean, thoughtful, and professional.'],
            ['id' => 2, 'name' => 'Design Teammate', 'role' => 'UI/UX Feedback', 'quote' => 'His design work feels modern and easy to understand, with careful attention to the details that make each screen feel complete.'],
            ['id' => 3, 'name' => 'Project Reviewer', 'role' => 'Mobile App Feedback', 'quote' => 'The layouts are user-friendly, the presentation is clear, and the overall experience feels polished from start to finish.']
        ]
    ],
    'skills' => [
        'eyebrow' => 'Skills',
        'heading' => 'Core strengths I rely on to build clear, practical, and polished digital products.',
        'items' => [
            ['id' => 1, 'title' => 'Web Development', 'level' => 92, 'description' => 'I build responsive websites and dashboards with clean structure, smooth interactions, and an experience that feels reliable and polished.'],
            ['id' => 2, 'title' => 'Mobile App Development', 'level' => 88, 'description' => 'I create mobile interfaces that are intuitive, organized, and designed to support real user needs with clarity.'],
            ['id' => 3, 'title' => 'UI/UX Design', 'level' => 90, 'description' => 'I design modern interfaces with strong visual hierarchy so each product feels professional, approachable, and easy to navigate.']
        ]
    ],
    'languages' => [
        'eyebrow' => 'Programming Languages',
        'heading' => 'Programming Languages I Use for Building Web and Mobile Applications.',
        'items' => [
            ['id' => 1, 'title' => 'HTML', 'logo' => '/assets/image/html-logo.png', 'description' => 'I use HTML to create well-structured page layouts with clear content flow and dependable semantic markup.'],
            ['id' => 2, 'title' => 'CSS', 'logo' => '/assets/image/css-logo.png', 'description' => 'CSS helps me shape layout, spacing, and visual polish so interfaces feel consistent, refined, and easy to read.'],
            ['id' => 3, 'title' => 'JavaScript', 'logo' => '/assets/image/javascript-logo.jpg', 'description' => 'I rely on JavaScript to add interaction, dynamic behavior, and smoother user experiences across the web.'],
            ['id' => 4, 'title' => 'Angular', 'logo' => '/assets/image/angular-logo.jpg', 'description' => 'Angular is one of my main tools for building structured web applications with reusable components and maintainable workflows.'],
            ['id' => 5, 'title' => 'Laravel', 'logo' => '/assets/image/laravel-logo.png', 'description' => 'I use Laravel to support backend logic, data handling, and organized application flows for web-based systems.'],
            ['id' => 6, 'title' => 'Kotlin', 'logo' => '/assets/image/kotlin logo.png', 'description' => 'Kotlin helps me build mobile application projects with a focus on usability, maintainability, and smooth performance.'],
            ['id' => 7, 'title' => 'Figma', 'logo' => '/assets/image/figma-logo.png', 'description' => 'Figma supports my design process for planning user flows, testing layouts, and presenting interface ideas clearly.'],
            ['id' => 8, 'title' => 'Canva', 'logo' => '/assets/image/canva-logo.png', 'description' => 'I use Canva to prepare supporting visuals and presentation assets that help ideas look polished and easy to understand.']
        ]
    ],
    'projects' => [
        'eyebrow' => 'Projects',
        'heading' => 'Selected work across dashboards, mobile concepts, interface design, and code-driven projects.',
        'items' => [
            ['id' => 1, 'title' => 'POS Dashboard', 'category' => 'POS System', 'summary' => 'A point-of-sale dashboard designed to streamline billing, improve inventory visibility, and support a faster cashier workflow.', 'tech' => ['Angular', 'POS UI', 'Inventory'], 'image' => '/assets/image/pos-dashboard.png', 'github' => 'https://github.com/RickyBarlovinto'],
            ['id' => 2, 'title' => 'Web App Dashboard', 'category' => 'Web App', 'summary' => 'A modern dashboard built to present information clearly, guide user actions, and maintain a clean professional look.', 'tech' => ['Angular', 'Dashboard', 'Responsive'], 'image' => '/assets/image/web-dashboard.png', 'github' => 'https://github.com/RickyBarlovinto'],
            ['id' => 3, 'title' => 'Mobile App Concept', 'category' => 'Mobile App', 'summary' => 'A mobile app concept focused on simple navigation, quick access to key tasks, and a clean screen structure.', 'tech' => ['Mobile UI', 'Cards', 'Flow Design'], 'image' => '/assets/image/mobile.png', 'github' => 'https://github.com/RickyBarlovinto'],
            ['id' => 4, 'title' => 'App Design Showcase', 'category' => 'App Design', 'summary' => 'A design showcase that highlights polished layouts, well-organized content, and strong visual hierarchy.', 'tech' => ['UI Design', 'Prototype', 'Layout'], 'image' => '/assets/image/app-design.png', 'github' => 'https://github.com/RickyBarlovinto'],
            ['id' => 5, 'title' => 'GitHub Projects', 'category' => 'GitHub', 'summary' => 'A gateway to my GitHub portfolio where visitors can explore repositories, ongoing work, and code-based project samples.', 'tech' => ['GitHub', 'Repositories', 'Portfolio'], 'image' => '/assets/image/github-profile.png', 'github' => 'https://github.com/RickyBarlovinto']
        ],
        'githubHighlight' => [
            'eyebrow' => 'GitHub Projects',
            'title' => 'Explore more of my work directly through GitHub.',
            'description' => 'This section gives visitors a direct path from the project previews to the code, making it easier to explore my repositories, workflow, and ongoing development work.',
            'image' => '/assets/image/github-profile.png',
            'buttonLabel' => 'Open GitHub Profile',
            'buttonHref' => 'https://github.com/RickyBarlovinto'
        ]
    ],
    'contact' => [
        'eyebrow' => 'Contact',
        'heading' => 'Let’s build something useful, polished, and thoughtfully designed.',
        'formSuccessMessage' => 'Thanks for reaching out. Your message has been sent successfully.',
        'methods' => [
            ['id' => 1, 'label' => 'Email', 'value' => 'barlovintoricky@gmail.com', 'href' => 'mailto:barlovintoricky@gmail.com'],
            ['id' => 2, 'label' => 'Facebook', 'value' => 'Ricky Paran', 'href' => 'https://www.facebook.com/'],
            ['id' => 3, 'label' => 'Instagram', 'value' => 'rikki_maru.xx', 'href' => 'https://www.instagram.com/rikki_maru.xx/'],
            ['id' => 4, 'label' => 'GitHub', 'value' => 'github.com/RickyBarlovinto', 'href' => 'https://github.com/RickyBarlovinto']
        ]
    ],
    'footer' => [
        'text' => 'Ricky Barlovinto © {{year}}. Crafted for clean digital experiences.'
    ]
];

$portfolioStmt = $pdo->prepare('INSERT INTO portfolio_content (id, payload, updated_at) VALUES (1, :payload, :updatedAt)');
$portfolioStmt->execute([
    'payload' => json_encode($portfolio, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES),
    'updatedAt' => gmdate('Y-m-d H:i:s')
]);

$adminStmt = $pdo->prepare('INSERT INTO admin_users (username, password_hash, created_at) VALUES (:username, :passwordHash, :createdAt)');
$adminStmt->execute([
    'username' => 'admin',
    'passwordHash' => password_hash('portfolio123', PASSWORD_DEFAULT),
    'createdAt' => gmdate('Y-m-d H:i:s')
]);

fwrite(STDOUT, "Database initialized successfully.\n");
