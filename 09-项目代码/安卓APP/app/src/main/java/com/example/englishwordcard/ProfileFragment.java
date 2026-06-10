package com.example.englishwordcard;

import android.os.Bundle;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.Button;
import android.widget.TextView;
import android.widget.Toast;
import androidx.fragment.app.Fragment;

import com.example.englishwordcard.api.ApiClient;
import com.example.englishwordcard.api.ApiInterface;
import com.example.englishwordcard.model.User;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class ProfileFragment extends Fragment {

    private TextView tvUsername, tvScore;
    private Button btnLogout;

    public ProfileFragment() {
        // Required empty public constructor
    }

    @Override
    public View onCreateView(LayoutInflater inflater, ViewGroup container, Bundle savedInstanceState) {
        // Inflate the layout for this fragment
        View view = inflater.inflate(R.layout.fragment_profile, container, false);

        // 初始化控件
        tvUsername = view.findViewById(R.id.tv_username);
        tvScore = view.findViewById(R.id.tv_score);
        btnLogout = view.findViewById(R.id.btn_logout);

        // 加载用户信息
        loadUserInfo();

        // 退出登录按钮点击事件
        btnLogout.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                logout();
            }
        });

        return view;
    }

    // 加载用户信息
    private void loadUserInfo() {
        // 模拟用户ID，实际应该从登录状态获取
        int userId = 1;

        // 这里可以添加实际的获取用户信息的逻辑
        // 例如调用API获取用户信息
        tvUsername.setText("用户" + userId);
        tvScore.setText("积分: 100");

        // 实际API调用示例
        /*
        ApiInterface apiInterface = ApiClient.getClient().create(ApiInterface.class);
        Call<User> call = apiInterface.getCurrentUser("Bearer " + token);

        call.enqueue(new Callback<User>() {
            @Override
            public void onResponse(Call<User> call, Response<User> response) {
                if (response.isSuccessful() && response.body() != null) {
                    User user = response.body();
                    tvUsername.setText(user.getUsername());
                    tvScore.setText("积分: " + user.getScore());
                }
            }

            @Override
            public void onFailure(Call<User> call, Throwable t) {
                Toast.makeText(getContext(), "获取用户信息失败", Toast.LENGTH_SHORT).show();
            }
        });
        */
    }

    // 退出登录
    private void logout() {
        // 这里可以添加实际的退出登录逻辑
        Toast.makeText(getContext(), "退出登录", Toast.LENGTH_SHORT).show();
    }
}