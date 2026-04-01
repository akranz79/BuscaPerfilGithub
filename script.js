let myChart = null;

async function searchProfile() {
    const username = document.getElementById('username').value;
    if (!username) return alert("Digite um usuário!");

    try {
        // Busca dados do perfil
        const userRes = await fetch(`https://api.github.com/users/${username}`);
        if (!userRes.ok) throw new Error("Usuário não encontrado");
        const userData = await userRes.json();

        // Busca repositórios para analisar linguagens
        const reposRes = await fetch(`https://api.github.com/users/${username}/repos?per_page=100`);
        const reposData = await reposRes.json();

        displayProfile(userData);
        processLanguages(reposData);
    } catch (err) {
        alert(err.message);
    }
}

function displayProfile(user) {
    document.getElementById('profile-card').classList.remove('hidden');
    document.getElementById('avatar').src = user.avatar_url;
    document.getElementById('name').innerText = user.name || user.login;
    document.getElementById('bio').innerText = user.bio || "Sem descrição disponível.";
}

function processLanguages(repos) {
    const langs = {};
    
    repos.forEach(repo => {
        if (repo.language) {
            langs[repo.language] = (langs[repo.language] || 0) + 1;
        }
    });

    const labels = Object.keys(langs);
    const data = Object.values(langs);

    updateStack(labels);
    renderChart(labels, data);
}

function updateStack(languages) {
    const badge = document.getElementById('stack-badge');
    // Lógica simples de definição de stack baseada na linguagem predominante
    const topLang = languages[0] || "Explorador";
    
    let stack = "Generalista";
    if (["JavaScript", "TypeScript", "HTML"].includes(topLang)) stack = "Frontend / Fullstack";
    else if (["Python", "Java", "C#", "Go"].includes(topLang)) stack = "Backend Developer";
    else if (["Swift", "Kotlin"].includes(topLang)) stack = "Mobile Developer";

    badge.innerText = `Stack: ${stack} (${topLang})`;
}

function renderChart(labels, data) {
    const ctx = document.getElementById('languagesChart').getContext('2d');
    
    if (myChart) myChart.destroy(); // Destroi gráfico anterior se existir

    myChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: labels,
            datasets: [{
                data: data,
                backgroundColor: ['#f1e05a', '#2b7489', '#563d7c', '#e34c26', '#3572A5', '#b07219']
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { title: { display: true, text: 'Distribuição de Linguagens' } }
        }
    });
}
