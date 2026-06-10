package com.example.englishwordcard.model;

public class Score {
    private int id;
    private int userId;
    private int points;
    private String type;

    public Score() {
    }

    public Score(int userId, int points, String type) {
        this.userId = userId;
        this.points = points;
        this.type = type;
    }

    public int getId() {
        return id;
    }

    public void setId(int id) {
        this.id = id;
    }

    public int getUserId() {
        return userId;
    }

    public void setUserId(int userId) {
        this.userId = userId;
    }

    public int getPoints() {
        return points;
    }

    public void setPoints(int points) {
        this.points = points;
    }

    public String getType() {
        return type;
    }

    public void setType(String type) {
        this.type = type;
    }

}