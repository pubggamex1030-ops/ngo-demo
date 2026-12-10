/** Admin Add/Edit Member form: fee line, district posts and file size limits. Load after states-districts.js. */
window.memberForms = {};

function initMemberForm(root) {
    var p = root.dataset.prefix;
    var byId = function (name) { return document.getElementById(p + '_' + name); };
    var designation = byId('designation_id');
    var state = byId('state');
    var district = byId('district');
    var postBox = byId('post_box');
    var post = byId('post_id');
    var feeInfo = byId('fee_info');
    var validTill = byId('valid_till');
    var current = { id: postBox.dataset.currentId || '', name: postBox.dataset.currentName || '', state: state.value, district: district.value };

    function setPostMessage(text) {
        post.innerHTML = '';
        post.add(new Option(text, ''));
        post.disabled = true;
    }

    function showFee() {
        var option = designation.selectedOptions[0];
        if (!option || !option.value) { feeInfo.textContent = ''; return; }
        var years = parseInt(option.dataset.years, 10);
        feeInfo.textContent = 'Fee ₹' + option.dataset.fee + ', validity ' + years + (years > 1 ? ' years' : ' year');
    }

    function loadPosts() {
        var option = designation.selectedOptions[0];
        var needed = !!option && option.dataset.posts === '1';
        postBox.hidden = !needed;
        post.required = needed;
        if (!needed) { setPostMessage(''); return; }
        if (!state.value || !district.value) { setPostMessage('First select state and district'); return; }
        setPostMessage('Loading posts...');
        var wantState = state.value, wantDistrict = district.value;
        fetch(root.dataset.vacantUrl + '?state=' + encodeURIComponent(wantState) + '&district=' + encodeURIComponent(wantDistrict))
            .then(function (res) { return res.json(); })
            .then(function (res) {
                if (wantState !== state.value || wantDistrict !== district.value) return;
                if (!res.posts || !res.posts.length) { setPostMessage('Could not load posts. Please try again.'); return; }
                setPostMessage('Select post');
                res.posts.forEach(function (item) { post.add(new Option(item.name, item.id)); });
                // The member's own post counts as taken, so it is missing from the list.
                var sameDistrict = current.state === wantState && current.district === wantDistrict;
                if (current.id && current.id !== '0' && sameDistrict && !post.querySelector('option[value="' + current.id + '"]')) {
                    post.add(new Option(current.name, current.id));
                }
                if (sameDistrict) post.value = current.id;
                post.disabled = false;
            })
            .catch(function () { setPostMessage('Could not load posts. Please try again.'); });
    }

    designation.addEventListener('change', function () {
        validTill.value = '';
        showFee();
        loadPosts();
    });
    state.addEventListener('change', function () { setTimeout(loadPosts, 0); });
    district.addEventListener('change', loadPosts);

    root.querySelectorAll('input[type=file][data-max]').forEach(function (input) {
        input.addEventListener('change', function () {
            if (input.files[0] && input.files[0].size > parseInt(input.dataset.max, 10)) {
                alert('File is too large. Maximum ' + Math.round(input.dataset.max / 1048576) + ' MB.');
                input.value = '';
            }
        });
    });

    window.memberForms[p] = {
        /** Call after filling the form with a member's values. */
        refresh: function (postId, postName) {
            current = { id: String(postId || ''), name: postName || '', state: state.value, district: district.value };
            showFee();
            loadPosts();
        }
    };
    showFee();
    loadPosts();
}

document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('.member-form').forEach(initMemberForm);
});
